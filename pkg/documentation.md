# Tabulator

Complex Tables, Simple Code

Tabulator allows you to create interactive tables in seconds from any HTML Table, JavaScript Array, AJAX data source or JSON formatted data.

http://tabulator.info

MIT license

---

### PHP:

```php
  use Waxedphp\Tabulator\Setter as Tabulator;

  $tabulator = new Tabulator($this->waxed);
  $tabulator->addDataset('Plugins',[
    ['id' => 1, 'name' => 'jsonviewer', 'progress'=>10, 
    'description' => 'Utility for viewing structured JSON data.',
    'license' => 'MIT',],
    ['id' => 2, 'name' => 'apexcharts', 'progress'=>5, 
    'description' => 'Chart visualization toolset.',
    'license' => 'MIT',],
    ['id' => 3, 'name' => 'lightbox', 'progress'=>5, 
    'description' => 'Classical image gallery.',
    'license' => 'MIT',],
  ])->setColors(['#990000','#009900'])
    ->setFormatter('progress', 'progress')
    ->setFormatter('height', 'star', ['stars'=>5])
    ->setFormatter('col', 'color')
    ->setLocalPagination(50)
    ->setSetup([
      //'height'=>'500px',
      'selectable' => 1,
      'locale' => 'en',
  ]);

  $this->waxed->pick('main')->display([
    'data' => [
      'payload1' => $tabulator->forTabulator(),
    ],
  ],$tpl.'/tabulator');

```

---

### HTML:

```html

  <div class="waxed-tabulator"
    data-name="payload1"

  ></div>

```
---



---

### PHP Methods:

```php
// adds dataset:
$obj->addDataset(string $title, array $content);

// set colors:
$obj->setColors(['#990000','#009900']);

// set formatter for column:
$obj->setFormatter(string $columnName, string $formatterName, array $formatterOptions = []);

// set local pagination:
$obj->setLocalPagination(int $recordsPerPage);

// set other available options:
$obj->setSetup(array $setup);

// return settings for frontend:
$obj->value();
```

---

### Options:


