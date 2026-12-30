# Changing the look of a table

You usually don't have to do anything: a table takes its colors from your page. Text, links and check marks look like the rest of the page, backgrounds are transparent, and lines and shades are made from the color of your text.

![The same table on a white, dark, sepia and green page](neutral.png)

| You want to | Use | Needs Sass |
|---|---|---|
| Highlight in your own color | [Three color settings](#1-three-color-settings) | No |
| Change sizes, spacing or details | [Your own CSS](#2-your-own-css) | No |
| A completely different look | [A ready-made style](#3-a-ready-made-style) | Yes |
| A ready-made style in your colors | [Its variables](#4-a-ready-made-style-in-your-colors) | Yes |

You can mix all of them on one page.

## 1. Three color settings

Put them on `:root` in your stylesheet. All are optional:

```css
:root {
  --tabulator-accent: #4fc3f7;
  --tabulator-background: #0f1b2d;
  --tabulator-color: #dbe7ff;
}
```

| Setting | Used for | Without it |
|---|---|---|
| `--tabulator-accent` | Sorting, selected rows, the current page, editing | The color of the text |
| `--tabulator-background` | Parts that cover others: menus, lists, frozen columns | Usually white |
| `--tabulator-color` | Text in those parts | Usually black |

**On a dark or colored page, set the last two** to the background and text color of your page. Otherwise a menu or a frozen column will be white.

If your page already has its colors in variables, just connect them:

```css
:root {
  --tabulator-accent: var(--primary);
  --tabulator-background: var(--surface);
  --tabulator-color: var(--on-surface);
}
```

These names are from Beer CSS, so with [waxedphp/beercss](https://github.com/waxedphp/beercss) use `body` instead of `:root`, because Beer CSS sets its colors there.

## 2. Your own CSS

Add a class to the table:

```html
<div class="waxed-tabulator table-comfortable" data-name="projects"></div>
```

Then write the changes for it:

```css
.table-comfortable.waxed-tabulator {
  border-radius: 10px;
  font-size: 16px;
}
.table-comfortable .tabulator-row .tabulator-cell {
  padding: 10px;
}
.table-comfortable .tabulator-row .tabulator-cell .tabulator-tick  { fill: #2e7d32; }
.table-comfortable .tabulator-row .tabulator-cell .tabulator-cross { fill: #c62828; }
.table-comfortable [tabulator-field="price"] { text-align: right; }
```

The last line changes only the column with the field `price`.

These are the parts you'll need most often:

| Selector | Part of the table |
|---|---|
| `.tabulator-header`, `.tabulator-col` | The header and its columns |
| `.tabulator-col-title` | The title of a column |
| `.tabulator-row`, `.tabulator-row-even` | All rows, every second row |
| `.tabulator-selected` | A selected row |
| `.tabulator-cell` | A cell |
| `.tabulator-footer`, `.tabulator-page` | The footer and its page buttons |
| `.tabulator-placeholder` | The space shown when there are no rows |

The styles of the plugin are loaded after yours, so your rules must be more specific. If a change has no effect:

1. Right-click the part in your browser and choose Inspect.
2. Find the rule that sets the value now, and copy its whole selector.
3. Put your own class in front of it.

That's why the check marks above have such a long selector.

## 3. A ready-made style

Oli Folkerd, the author of Tabulator, prepared several complete styles. They are installed together with the plugin:

| Style | Look |
|---|---|
| `tabulator_simple` | White, with thin lines |
| `tabulator_modern` | White and blue, with a blue edge |
| `tabulator_site` | Dark header, light rows |
| `tabulator_site_dark` | Black, with a green line |
| `tabulator_midnight` | Gray and dark |
| `tabulator_bootstrap4`, `tabulator_bootstrap5` | Like Bootstrap |
| `tabulator_bulma` | Like Bulma |
| `tabulator_materialize` | Like Materialize |
| `tabulator_semanticui` | Like Semantic UI |

![Six different styles of the same table](styles.png)

Such a style has its own colors and doesn't follow your page. The last five work without their frameworks too.

A style can't be simply linked, because the default one would still win. Instead, put it under your own class with Sass, which is already installed with [waxedphpdev](https://github.com/waxedphp/waxedphpdev).

**Step 1.** Create `styles/tables.scss` in your application, with only the styles you use:

```scss
@use "sass:meta";

.table-simple {
  @include meta.load-css("tabulator-tables/dist/css/tabulator_simple");
}

.table-dark {
  @include meta.load-css("tabulator-tables/dist/css/tabulator_site_dark");

  a { color: #82b1ff; }
}
```

The second one also changes the color of links, because blue is hard to see on black.

**Step 2.** Turn it into CSS. Run this in the folder that contains `node_modules`:

```bash
npx sass --no-source-map --style=compressed --load-path=node_modules \
  styles/tables.scss public/css/tables.css
```

**Step 3.** Link it in your page:

```html
<link rel="stylesheet" href="/css/tables.css">
```

**Step 4.** Put the table inside an element with the class. Here the class goes **around** the table, not on it:

```html
<div class="table-simple">
  <div class="waxed-tabulator" data-name="projects"></div>
</div>
```

**If the table has frozen columns,** add this inside the class in `tables.scss`. Without it, their text can be hard to read:

```scss
.table-site {
  @include meta.load-css("tabulator-tables/dist/css/tabulator_site");

  .tabulator .tabulator-header .tabulator-frozen,
  .tabulator-row .tabulator-cell.tabulator-frozen {
    color: inherit;
  }
}
```

## 4. A ready-made style in your colors

The styles are written with variables, so you can keep one and change its colors. Create a separate file, for example `styles/table-orange.scss`:

```scss
@use "sass:meta";

.table-orange {
  @include meta.load-css("tabulator-tables/src/scss/themes/tabulator_simple", $with: (
    "borderColor": #ffcc80,
    "headerBackgroundColor": #ff9800,
    "headerTextColor": #fff,
    "headerBorderColor": #ffb74d,
    "headerSeparatorColor": #ef6c00,
    "rowAltBackgroundColor": #fff8e1,
    "rowBorderColor": #ffe0b2,
    "rowHoverBackground": #ffecb3,
    "footerActiveColor": #ef6c00
  ));
}
```

Turn it into CSS and use it as in part 3.

All variables are at the beginning of each file in `node_modules/tabulator-tables/src/scss/themes/`. With `tabulator_modern`, a single one changes the main color: `$with: ("primary": #00897b)`.

**Use one file for each style of this kind.** Sass can set the variables only once in a file, and a second style there ends with an error.

## Good to know

- **Progress bars and stars** have their own colors. Those of progress bars are set in PHP: `setFormatter('done', 'progress', ['color' => ['red', 'orange', 'green']])`.
- **The height** is also set in PHP: `setSetup(['height' => 'auto'])`.
- **Menus and lists** are placed outside the table, so a class on the table or around it doesn't change them. Use the settings from part 1.
- **After an update of the plugin,** run the `sass` command again, because the ready-made styles may have changed.
- **Browsers:** the default style uses the CSS function `color-mix()`, available in browsers since 2023.

## Credits

The ready-made styles are part of [Tabulator](https://github.com/olifolkerd/tabulator) by Oli Folkerd, available under the MIT license. His own guide is at [tabulator.info](https://tabulator.info/docs/6.x/theme).
