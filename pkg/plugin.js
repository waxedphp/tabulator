
;(function ( $, window, document, undefined ) {

    var pluginName = 'tabulator',
        _search = '.waxed-tabulator',
        _api = ['setColumns', 'setContent'],
        defaults = {
          height:"330px",
          columns:[
            {title:"Loading", field:"loading"}
          ]
        },
        inited = false
        ;

    // Data can come from anyone: only these kinds of addresses become links.
    function isSafeUrl(url) {
      try {
        return ['http:', 'https:', 'mailto:', 'tel:', 'ftp:']
          .indexOf(new URL(url, document.baseURI).protocol) >= 0;
      } catch (e) {
        return false;
      }
    }

    function secureColumn(col) {
      if (!col || typeof col != 'object') return;
      if (Array.isArray(col.columns)) col.columns.forEach(secureColumn);

      // Tabulator inserts titles as HTML, unless they have a formatter.
      if (typeof col.titleFormatter == 'undefined') col.titleFormatter = 'plaintext';

      if (col.formatter == 'link') {
        var params = Object.assign({}, col.formatterParams);
        var url = params.url, field = params.urlField;
        delete params.urlField;
        params.url = function(cell) {
          var value = cell.getValue();
          if (typeof url == 'string') {
            value = url;
          } else if (typeof url == 'function') {
            value = url(cell);
          } else if (field) {
            value = String(field).split('.').reduce(function(o, key) {
              return (o === null || typeof o == 'undefined') ? o : o[key];
            }, cell.getData());
          }
          return isSafeUrl((params.urlPrefix || '') + value) ? value : '#';
        };
        col.formatterParams = params;
      };

      if (col.formatter == 'lookup') {
        var names = col.formatterParams || {};
        col.formatter = function(cell) {
          var value = cell.getValue();
          if (Object.prototype.hasOwnProperty.call(names, value)) return names[value];
          if (value === null || typeof value == 'undefined') return '';
          return document.createTextNode(value);
        };
      };
    }



    function Instance(pluggable,element,dd){
      var that = this;
      this.pluggable = pluggable;
      this.element = element;
      this.o = element;
      this.t = 'tabulator';
      this.dd = dd;
      this.name = '';
      this.cfg = {
      };
      this._rec = {};
      this._settings = '';
      this._remote = false;
      this._inited = false;

      this.setColumns = function(columns) {
        if (!Array.isArray(columns)) return;

        for (var i=0; i<columns.length; i++ ) {
          if ((typeof (columns[i].sorter) == 'string')&&(columns[i].sorter=='server')) {
            columns[i].sorter = function(a, b, aRow, bRow, column, dir, sorterParams){
              return true;
            };
          };
          secureColumn(columns[i]);
        };
        that.table.setColumns(columns);

      },

      this.setContent = function(data) {

        if (!data || typeof data != 'object') return;
        if (that._remote) return; // rows come from ajaxURL
        //console.log('DATA', data);

        that.table.setData(data)
        .then(function(){
            //run code after table has been successfuly updated
            //console.log('DATA.done');
        })
        .catch(function(error){
            //handle error loading data
        });


      },

      this.invalidate = function(RECORD){

      },

      this.setRecord = function(RECORD){
        if (typeof that.dd.name == 'undefined') return;
        var rec = that.pluggable.getvar(that.dd.name, RECORD);
        if (!rec || typeof rec != 'object') { return; };

        this._rec = Object.assign(this._rec, rec);
        if (this._inited) {
          this._setRecord();
        };

      },

      this._setRecord = function(){

        if (Object.keys(this._rec).length<1) {
          //console.log('nothing to do');
          return;
        };

        if (this._rec.settings && typeof this._rec.settings == 'object') {
          var settings = this._rec.settings;
          delete this._rec.settings;
          // Settings come with every value from PHP. Without a change
          // there is no need to build the table again.
          var json = JSON.stringify(settings);
          if (json != this._settings) {
            this._settings = json;
            this._inited = false;
            this._build(settings);
            return;
          };
        };

        if (typeof this._rec.columns == 'object') {
          that.setColumns(this._rec.columns);
        };

        if (typeof this._rec.value == 'object') {
          that.setContent(this._rec.value);
        };

        this._rec = {};

      },

      this.free = function() {
        if (typeof that.dd.name != 'undefined') {
          that.pluggable.setBehavior(that.dd.name + '/download', false);
        };
        if (that.table) that.table.destroy();
        that.table = null;
      },

      this._ajaxRequest = function(url,b,post,d){
        console.log('REQUESTING',url,b,post,d);
        return new Promise(function(resolve, reject){
            //do some async data retrieval then pass the array of row data back into Tabulator

            var data = {
              'data' : [],
              'last_page' : Math.ceil(16/post.size)
            };
            resolve(data);

            //if there is an error call this function and pass the error message or object into it
            //reject();
        });
      },

      this._filter = function(ev) {
        ev.preventDefault();ev.stopPropagation();

        var d = $(ev.currentTarget).serializeArray();
        console.log('filter', d);
        var f = '';
        for (var i=0; i<d.length; i++) {
          if (d[i].name == 'filter') {f = d[i].value; break; }
        };

        console.log(f);
        if (f == '') {
          this.table.clearFilter(true);
          return false;
        };

        var F = [];
        var cols = this.table.getColumnDefinitions();
        console.log(cols);
        F.push({field:'*', type:"like", value:f});
        /*
        for (var i=0; i<cols.length; i++) {
          if (
            (typeof cols[i].searchable == 'boolean')
            && (cols[i].searchable===true)
          ) {
            F.push({field:cols[i].field, type:"like", value:f});
          };
        };
        */

        //var FF = []; FF.push(F);console.log(FF);


        this.table.setFilter(F);

        return false;


      },
      this._build=function(settings) {
        // A copy: settings of one table must not get into the others.
        var cfg = Object.assign({}, defaults, settings);
        cfg.columns = JSON.parse(JSON.stringify(cfg.columns));
        if (Array.isArray(cfg.columns)) cfg.columns.forEach(secureColumn);
        this._remote = !!cfg.ajaxURL;
        if (this.table) this.table.destroy();
        var table = this.table = new Tabulator(that.element,cfg);

        this.table.on("tableBuilt", () => {
          if (that.table !== table) return;
          that._setRecord();
          that._inited = true;
          that.pluggable.setBehavior(that.dd.name + '/download',
          function(o){
            //console.log(o);
            if (typeof(o.type)!='string') o.type = 'csv';
            if (typeof(o.filename)!='string') o.filename = 'data.csv';
            var oo = {
              "bom":true
            };
            if (typeof(o.delimiter)=='string') oo.delimiter = o.delimiter;
            that.table.download(o.type, o.filename, oo);
          });
        });
        this.table.on("cellDblClick", function(e, cell, c){
          //e - the click event object
          //row - row component
          //console.log(e,cell,c);
        });
      },

      this.init=function() {

        //this._build(defaults);
        this._build({});


        /* {
            height:"311px",
            columns:[
              {title:"Loading", field:"loading", align:"center"}
            ],
            **
            ajaxRequesting:function(url, params){
    //url - the URL of the request
    //params - the parameters passed with the request
              console.log(url, params);
              //return false;
            },
            dataSorting:function(sorters){
              //console.log('sorting', sorters);
              //sorters - an array of the sorters currently applied
              for (var i=0 ; i<sorters.length; i++) {
                console.log(sorters[i].field,sorters[i].dir);
              };
              return true;
            },
            **
            **
            pagination:"local",
            paginationSize:5,
            paginationSizeSelector:[3, 6, 8, 10]
            **
            pagination:"remote", //enable remote pagination
            ajaxURL:that.pluggable._routes.action, //set url for ajax request
            ajaxParams:{
              token:"ABC123"

            }, //set any standard parameters to pass with the request
            paginationSize:5, //optional parameter to request a certain number of rows per page
            ajaxFiltering:true,

            ajaxSorting:false,

            ajaxRequestFunc:that._ajaxRequest
        });
        */

        //$(that.element).closest('form').submit(function(ev){that._filter(ev);});

        inited = true;
      },
      this._init_();
    }

    $.waxxx(pluginName, _search, Instance, _api);


})( jQuery, window, document );
/*--*/
//# sourceURL: /js/jam/boilerplate/plugin.js
