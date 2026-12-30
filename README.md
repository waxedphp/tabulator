# Tabulator for WaxedPHP

Interactive tables for your [WaxedPHP](https://github.com/waxedphp/waxedphp) application, built from ordinary PHP arrays.

![Table with progress bars, stars, check marks and links](doc/tabulator.png)

```php
use Waxedphp\Tabulator\Setter as Tabulator;

$table = new Tabulator($waxed);
$table->setLocalPagination(10)->setFormatter('done', 'progress');

$waxed->pick('main')->display(['projects' => $table->value($rows)], 'projects');
```

```html
<!-- projects.html -->
<div class="waxed-tabulator" data-name="projects"></div>
```

- **No column setup:** columns are created from the keys of your array
- **Sorting** by a click on the column title
- **Pagination** in the browser, or page by page from the server
- **Formatters** for progress bars, stars, money, links, images and more
- **CSV** both ways: load a file in PHP, let users download the table
- **Safe with foreign data:** HTML in cells and titles is shown as text

It uses the [Tabulator](https://tabulator.info) JavaScript library.

## Contents

- [Installation](#installation)
- [Data and columns](#data-and-columns)
- [Formatters](#formatters)
- [Pagination](#pagination)
- [Updating the table](#updating-the-table)
- [CSV files](#csv-files)
- [Download buttons](#download-buttons)
- [Other Tabulator options](#other-tabulator-options)
- [Colors](#colors)
- [Security](#security)
- [Building for production](#building-for-production)

## Installation

You need a working WaxedPHP application with `waxedphp/waxedphp` 0.3.27 or newer.

```bash
composer require waxedphp/tabulator
vendor/bin/wax --install=tabulator
```

The second command downloads the Tabulator library from npm. It comes from [waxedphpdev](https://github.com/waxedphp/waxedphpdev), which you need only for development and building.

Then add the plugin to your page:

```php
$waxed->plugin->uses('base', 'tabulator')->inMethod(__CLASS__, __FUNCTION__);
```

## Data and columns

Pass a list of rows. The keys become the columns:

```php
$rows = [
  ['name' => 'New website', 'done' => 80, 'priority' => 5],
  ['name' => 'Mobile app', 'done' => 35, 'priority' => 3],
];

$data = $table->value($rows);
```

The titles are the same as the keys. To change them, or to set any other [column option](https://tabulator.info/docs/6.x/columns), edit the result before you send it:

```php
$titles = ['name' => 'Project', 'done' => 'Progress'];

foreach ($data['columns'] as &$column) {
  $column['title'] = $titles[$column['field']] ?? $column['title'];
}
unset($column);
```

## Formatters

A formatter changes how a column looks. The third argument is optional:

```php
$table
  ->setFormatter('done', 'progress', ['min' => 0, 'max' => 100, 'color' => ['red', 'orange', 'green']])
  ->setFormatter('priority', 'star', ['stars' => 5])
  ->setFormatter('paid', 'tickCross')
  ->setFormatter('price', 'money', ['decimal' => ',', 'thousand' => ' ', 'symbol' => ' €', 'symbolAfter' => 'p'])
  ->setFormatter('country', 'lookup', ['cu' => 'Cuba', 'py' => 'Paraguay']);
```

| Formatter | Shows | Options |
|---|---|---|
| `progress` | A colored bar | `min`, `max`, `color`, `legendColor`, `legendAlign` |
| `star` | A rating | `stars` |
| `traffic` | A colored circle | `min`, `max`, `color` |
| `tickCross` | A check mark or a cross | `allowEmpty`, `allowTruthy`, `tickElement`, `crossElement` |
| `money` | A formatted amount | `decimal`, `thousand`, `symbol`, `symbolAfter`, `precision` |
| `lookup` | A name instead of a code | The list of names itself |
| `link` | A link | `label`, `labelField`, `urlField`, `urlPrefix`, `target` |
| `image` | A picture | `width`, `height`, `urlPrefix`, `urlSuffix` |
| `color` | The cell filled with a color | |
| `textarea` | Text with line breaks | |
| `rownum` | The number of the row | |
| `html` | The value as HTML, see [Security](#security) | |

Unknown options are left out.

A link can take its text from one field and its address from another:

```php
$table->setFormatter('name', 'link', ['urlField' => 'url', 'target' => '_blank']);
```

A column named `link` becomes a link by itself.

The formatters `datetime` and `datetimediff` need the [luxon](https://moment.github.io/luxon/) library, which isn't included. The easiest way is to format dates in PHP.

## Pagination

For smaller tables, send all rows at once and let the browser divide them:

```php
$table->setLocalPagination(10);
```

For large tables, load only the page the user is looking at:

```php
$table->setRemotePagination('/orders/page', 20);
$table->addDataset('Orders', [['id' => null, 'customer' => null, 'total' => null]]);

$waxed->pick('main')->display(['orders' => $table->forTabulator()], 'orders');
```

The empty row only tells the table which columns to create. The browser then asks for `/orders/page?page=1&size=20`, and your address answers with JSON:

```php
$size = max(1, min(100, (int) ($_GET['size'] ?? 20)));
$page = max(1, (int) ($_GET['page'] ?? 1));
$offset = ($page - 1) * $size;

// load $size rows from $offset, and the number of all rows

header('Content-Type: application/json');
echo json_encode([
  'last_page' => (int) ceil($count / $size),
  'data' => $rows,
]);
```

Check in this code that the user may see the data. It's an ordinary address that anyone can open.

## Updating the table

Send new rows with `inspire()`:

```php
$waxed->pick('main')->inspire(['projects' => $table->value($rows)]);
$waxed->flush();
```

If the settings are the same as before, the table stays and only its content changes. Tables with remote pagination load their rows themselves, so rows sent this way are ignored.

## CSV files

```php
$table->loadCSVFile('/path/to/customers.csv', ';', '"', 'CP1250');
$data = $table->forTabulator();
```

The arguments after the file name are optional: the delimiter, the quote character and the encoding. Without them it's `;`, `"` and UTF-8.

The first line contains the titles. The fields themselves are named `A`, `B`, `C` and so on, as in a spreadsheet, so use these names for formatters:

```php
$table->setFormatter('C', 'money')->loadCSVFile('/path/to/customers.csv');
```

The whole file is loaded into memory and sent to the browser, so this is meant for smaller files.

## Download buttons

Every table can be downloaded by a link with the action `NAME/download`, where `NAME` is the `data-name` of the table:

```html
<a href="{{ajax}}" class="waxed-action" data-action="projects/download"
  data-type="csv" data-filename="projects.csv" data-delimiter=";">Download CSV</a>
```

`data-type` can be `csv`, `json`, `jsonLines` or `html`. Give the file a matching name in `data-filename`. The file is created in the browser, and nothing is sent to the server.

With remote pagination, it contains only the rows that are loaded.

## Other Tabulator options

`setSetup()` passes any [Tabulator option](https://tabulator.info/docs/6.x/options) that can be written as JSON:

```php
$table->setSetup([
  'height' => '500px',
  'layout' => 'fitColumns',
  'initialSort' => [['column' => 'done', 'dir' => 'desc']],
]);
```

The table is 330 px high unless you change it. Use `'height' => 'auto'` to fit the content.

## Colors

A table takes its colors from your page, so it fits light and dark pages without any setup. To highlight sorting, selected rows and the current page in your own color, add this to your CSS:

```css
:root {
  --tabulator-accent: #1976d2;
}
```

On a dark or colored page, also set the colors of menus, lists and frozen columns:

```css
:root {
  --tabulator-background: #0f1b2d;
  --tabulator-color: #dbe7ff;
}
```

For your own changes and ready-made styles, including the dark one from earlier versions, see [doc/Styles.md](doc/Styles.md).

## Security

- **HTML in cells and titles is shown as text,** even when it comes from an uploaded CSV file.
- **Links** open only `http`, `https`, `mailto`, `tel`, `ftp` and relative addresses. Anything else, such as `javascript:`, leads to `#`.
- **The `html` formatter runs what you give it.** Use it only for HTML created by your own application.
- To use HTML in a title on purpose, set `'titleFormatter' => 'html'` for that column.
- **Every column you send reaches the browser,** so leave out fields the user shouldn't see.

## Building for production

```bash
vendor/bin/wax --development
vendor/bin/wax --compile
vendor/bin/wax --production
```

Open each page once in development mode before you build. Build again after every update of this package or of `waxedphp`.

## License

This plugin is available under the MIT license. So is [Tabulator](https://github.com/olifolkerd/tabulator) by Oli Folkerd.
