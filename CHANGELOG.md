# parse-xml changelog

All notable changes to parse-xml are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/). This project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## 5.2.1 (2026-12-28)

### Fixed

-   The line, column, and excerpt reported for an error that follows a character outside the Basic Multilingual Plane (such as an emoji) are now correct. [#57](https://github.com/rgrove/parse-xml/pull/57) (@anticipate218)

## 5.2.0 (2026-11-11)

### Added

-   Added a new `maxElementDepth` parser option, which limits how deeply elements may be nested. A document that exceeds the limit is rejected with an `XmlError`. The default limit is 256, so documents with elements nested more deeply than that will now be rejected unless you raise the limit. Previously, a deeply nested document could cause the parser, or recursive traversal of the resulting node tree, to throw a `RangeError` by exhausting the call stack. [#54](https://github.com/rgrove/parse-xml/issues/54)

### Fixed

-   An XML declaration with no whitespace between the encoding declaration and the standalone declaration (e.g. `<?xml version="1.0" encoding="UTF-8"standalone="yes"?>`) is now rejected, as required by the XML spec. [#53](https://github.com/rgrove/parse-xml/pull/53)

-   An XML declaration with an empty or incomplete encoding or standalone declaration (e.g. `encoding=""`, `encoding=`, or `standalone` without a value) is now rejected. Previously, the invalid declaration was silently ignored.

-   A doctype declaration with no whitespace before its system identifier (e.g. `<!DOCTYPE a SYSTEM"a.dtd">` or `<!DOCTYPE a PUBLIC "a""a.dtd">`) is now rejected, as required by the XML spec.

-   Parsing a text node, CDATA section, comment, or processing instruction that contains many carriage returns is no longer extremely slow. Line break normalization previously took time proportional to the square of the number of carriage returns, so a document containing a few hundred kilobytes of carriage returns could take many seconds to parse.

-   `XmlNode#document` and `XmlNode#isRootNode` no longer recurse up the node tree, so they can no longer exhaust the call stack in a deeply nested tree. `isRootNode` is also faster, which speeds up `toJSON()`.

## 5.1.0 (2026-11-01)

### Security

-   Fixed a parser differential in which the internal subset of a `<!DOCTYPE>` declaration ended at the first `]>`, even when that `]>` appeared inside a quoted literal, comment, or processing instruction where it's allowed by the XML spec. A crafted document could cause parse-xml to treat content inside the DTD as document content, so parse-xml and spec-compliant XML parsers could see different elements and text in the same document. The internal subset now ends at the first `]` that isn't inside a literal, comment, or processing instruction. [GHSA-wq5m-2ff9-78fr](https://github.com/rgrove/parse-xml/security/advisories/GHSA-wq5m-2ff9-78fr)

### Added

-   Added a new `rejectAttributeListDeclarations` parser option. When `true`, a document will be rejected with a parse error if its DTD internal subset contains an attribute-list declaration (`<!ATTLIST ...>`) or a parameter entity reference (which could contain an attribute-list declaration). parse-xml ignores attribute-list declarations, but other XML parsers may use them to add default attribute values or normalize attribute values, so this option can help prevent parser differentials in applications that rely on parse-xml and another XML parser interpreting the same untrusted document the same way.

### Fixed

-   Well-formed documents with `]>` inside a quoted literal, comment, or processing instruction in a DTD internal subset (e.g. `<!ENTITY x "]>">`) are no longer rejected.

-   Some malformed DTD internal subsets that were previously accepted are now rejected, including those containing unknown or lowercase declaration keywords (e.g. `<!element>`), unclosed declarations, literals, comments, or processing instructions, malformed parameter entity references, conditional sections, or elements. parse-xml still doesn't fully validate the syntax of markup declarations.

-   The position reported for an invalid character that follows a character outside the Basic Multilingual Plane (such as an emoji) is now correct.

-   When `includeOffsets` is `true` and a document contains a character outside the Basic Multilingual Plane (such as an emoji), the `end` offset of a node that ends at the very end of the document is now the document's length instead of `Infinity`.

## 5.0.0 (2026-08-29)

parse-xml is now an ES module. The API is completely unchanged, but the package format and the minimum supported Node.js version have changed. See below for details.

### Breaking Changes

-   **parse-xml is now an ES module.** The package sets `"type": "module"` and ships ESM rather than CommonJS.

    If you already use `import`, you don't need to change anything:

    ```js
    import { parseXml } from '@rgrove/parse-xml';
    ```

    Using `require()` also still works in Node.js 22+ thanks to [`require(esm)`](https://nodejs.org/api/modules.html#loading-ecmascript-modules-using-require):

    ```js
    const { parseXml } = require('@rgrove/parse-xml');
    ```

    There are two cases that will require a change: bundlers or runtimes that can't resolve ESM at all will no longer work, and if your own project is CommonJS *and* written in TypeScript, you'll need TypeScript 5.8 or later with `"module": "nodenext"`. Older versions of TypeScript and configs using `"module": "node16"` don't support `require(esm)` and will report an error.

-   **Node.js 22.12.0 is now the minimum supported version** (up from 14.0.0, which hadn't actually been tested in some time).

-   **The package now has an `exports` map**, so only its public API can be imported. The root entry and the `Xml*` node classes are unaffected:

    ```js
    import { parseXml, XmlElement } from '@rgrove/parse-xml';
    import { XmlElement } from '@rgrove/parse-xml/dist/lib/XmlElement.js';
    ```

    But `Parser`, `StringScanner`, `syntax`, and `types` are no longer importable. These were never documented as public or exported from the package's entry point so this is unlikely to affect most people.

-   **The browser bundle at `dist/browser.js` is now ESM** rather than CommonJS. This is the file bundlers pick up via the `browser` field, so it should be transparent. As an added bonus, it's also 1.1 KB smaller now.

    The minified global bundle at `dist/global.min.js` is unchanged, so loading parse-xml from a CDN with a `<script>` element and using the `parseXml` global works exactly as before.

### Other Changes

-   **The published npm package is about 40% smaller** (48 KB packed, down from 82 KB in 4.2.3) because it no longer includes unnecessary sourcemaps that are only useful during development.

## 4.2.3 (2026-07-26)

### Fixed

-   A document that starts with a valid processing instruction whose first characters are `xml`, such as `<?xml-stylesheet ...?>`, is no longer incorrectly rejected for having an invalid XML declaration. [#47](https://github.com/rgrove/parse-xml/pull/47) (@spokodev)

## 4.2.2 (2026-07-10)

### Fixed

-   A malformed numeric character reference with one or more trailing non-digit characters (e.g. `&#65a;`, `&#x41g;`) now results in an "Invalid character reference" error. Previously the trailing non-digit characters were silently ignored, which didn't conform to the XML specification. [#45](https://github.com/rgrove/parse-xml/pull/45) (@spokodev)

## 4.2.1 (2026-06-27)

### Fixed

-   A character reference for a carriage return (`&#xD;` / `&#13;`) in element text content is now correctly preserved as a literal `\r` rather than being normalized to `\n`. [#41](https://github.com/rgrove/parse-xml/pull/41) (@spokodev)

## 4.2.0 (2024-10-24)

Faster! Smaller! Better in ways you can't even see and probably don't care about! And still completely backwards compatible.

### Improved

-   Parsing performance in Node.js 22 is up to 28% faster than version 4.1.0. Note that the performance gain will vary depending on the document being parsed.

-   The minified bundle size has been reduced by a mind-blowing 87 bytes (uncompressed).

### Changed

-   Moved initial parsing steps out of the `Parser` constructor and into a new `parse()` method. [#35](https://github.com/rgrove/parse-xml/pull/35)

    This change is an internal refactoring that doesn't affect the public API, but may make error handling easier for people who like living dangerously and are using parse-xml internals in interesting ways.

### Fixed

-   The parser now throws an error when it encounters an invalid character in an encoding declaration.

## 4.1.0 (2023-02-04)

### Added

-   Added a new `includeOffsets` parser option. [#25](https://github.com/rgrove/parse-xml/pull/25)

    When `true`, the starting and ending byte offsets of each node in the input string will be made available via `start` and `end` properties on the node. The default is `false`.

    This option is useful if you want to preserve the original source text of each node when later serializing a document back to XML. Previously, the original source text was always discarded, which meant that if you parsed a document and then serialized it, the original source text would be lost.

    ```js
    const { parseXml } = require('@rgrove/parse-xml');

    let xml = '<root><child /></root>';
    let doc = parseXml(xml, { includeOffsets: true });

    console.log(doc.root.toJSON());
    // => { type: 'element', name: 'root', start: 0, end: 22, ... }

    console.log(doc.root.children[0].toJSON());
    // => { type: 'element', name: 'child', start: 6, end: 15, ... }
    ```

-   Added a new `preserveXmlDeclaration` parser option. [#31](https://github.com/rgrove/parse-xml/pull/31)

    When `true`, an `XmlDeclaration` node representing the XML declaration (if there is one) will be included in the parsed document. When `false`, the XML declaration will be discarded. The default is `false`, which matches the behavior of previous versions.

    This option is useful if you want to preserve the XML declaration when later serializing a document back to XML. Previously, the XML declaration was always discarded, which meant that if you parsed a document with an XML declaration and then serialized it, the original XML declaration would be lost.

    ```js
    const { parseXml } = require('@rgrove/parse-xml');

    let xml = '<?xml version="1.0" encoding="UTF-8"?><root />';
    let doc = parseXml(xml, { preserveXmlDeclaration: true });

    console.log(doc.children[0].toJSON());
    // => { type: 'xmldecl', version: '1.0', encoding: 'UTF-8' }
    ```

-   Added a new `preserveDocumentType` parser option. [#32](https://github.com/rgrove/parse-xml/pull/32)

    When `true`, an `XmlDocumentType` node representing a document type declaration (if there is one) will be included in the parsed document. When `false`, any document type declaration encountered will be discarded. The default is `false`, which matches the behavior of previous versions.

    Note that the parser only includes the document type declaration in the node tree; it doesn't actually validate the document against the DTD, load external DTDs, or resolve custom entity references.

    This option is useful if you want to preserve the document type declaration when later serializing a document back to XML. Previously, the document type declaration was always discarded, which meant that if you parsed a document with a document type declaration and then serialized it, the original document type declaration would be lost.

    ```js
    const { parseXml } = require('@rgrove/parse-xml');

    let xml = '<!DOCTYPE root SYSTEM "root.dtd"><root />';
    let doc = parseXml(xml, { preserveDocumentType: true });

    console.log(doc.children[0].toJSON());
    // => { type: 'doctype', name: 'root', systemId: 'root.dtd' }

    xml = '<!DOCTYPE kittens [<!ELEMENT kittens (#PCDATA)>]><kittens />';
    doc = parseXml(xml, { preserveDocumentType: true });

    console.log(doc.children[0].toJSON());
    // => {
    //   type: 'doctype',
    //   name: 'kittens',
    //   internalSubset: '<!ELEMENT kittens (#PCDATA)>'
    // }
    ```

### Changed

-   Errors thrown by the parser are now instances of a new `XmlError` class, which extends `Error`. These errors still have all the same properties as before, but now with improved type definitions. [#27](https://github.com/rgrove/parse-xml/issues/27)

### Fixed

-   Leading and trailing whitespace in comment content is no longer trimmed. This issue only affected parsing when the `preserveComments` parser option was enabled. [#28](https://github.com/rgrove/parse-xml/issues/28)

-   Text content following a CDATA section is no longer appended to the preceding `XmlCdata` node. This issue only affected parsing when the `preserveCdata` parser option was enabled. [#29](https://github.com/rgrove/parse-xml/issues/29)

## 4.0.1 (2022-10-17)

### Fixed

-   The `parseXml()` function's `options` argument is now correctly marked as optional. [[#23](https://github.com/rgrove/parse-xml/issues/23)]

## 4.0.0 (2022-09-25)

parse-xml has been rewritten in TypeScript. The API is unchanged, but the `parseXml()` function is now a named export rather than a default export, which will require a small change to how you import it. See below for details.

This release also contains major performance improvements. Parsing is now 1.4x to 2.5x as fast as it was in 3.0.0, depending on the document being parsed.

### Breaking Changes

-   The `parseXml()` function is now a named export rather than the default export. Please update your `import` and `require` statements accordingly:

    **ESM**

    ```diff
    -import parseXml from '@rgrove/parse-xml';
    +import { parseXml } from '@rgrove/parse-xml';
    ```

    **CommonJS**

    ```diff
    -const parseXml = require('@rgrove/parse-xml');
    +const { parseXml } = require('@rgrove/parse-xml');
    ```

-   XML node classes (`XmlNode`, `XmlDocument`, `XmlElement`, etc.) are now named exports of the `@rgrove/parse-xml` package rather than properties on the `parseXml()` function. This is unlikely to affect most people since there aren't many reasons to use these classes directly.

    **ESM**

    ```diff
    -import parseXml from '@rgrove/parse-xml';
    -const { XmlNode } = parseXml;
    +import { parseXml, XmlNode } from '@rgrove/parse-xml';
    ```

    **CommonJS**

    ```diff
    -const parseXml = require('@rgrove/parse-xml');
    -const { XmlNode } = parseXml;
    +const { parseXml, XmlNode } = require('@rgrove/parse-xml');
    ```

-   The minified browser-ready global bundle, which was previously located at `dist/umd/parse-xml.min.js`, is now located at `dist/global.min.js`. This is unlikely to affect most people because this file isn't used by Node.js or by browser bundlers like webpack. It's only a convenience for people who want to load parse-xml directly from a CDN like unpkg with a `<script>` element and use it via a `parseXml()` global.

    ```diff
    -<script src="https://unpkg.com/@rgrove/parse-xml@3.0.0/dist/umd/parse-xml.min.js"></script>
    +<script src="https://unpkg.com/@rgrove/parse-xml@4.0.0/dist/global.min.js"></script>
    ```

-   Node.js 12 is no longer supported. Node.js 14 is now the minimum supported version.

### Other Changes

-   Parsing performance has been improved significantly, and is now 1.4 to 2.5 times as fast as it was in 3.0.0, depending on the document being parsed.

-   The package now includes a browser-specific entry point that's optimized for minification. Using parse-xml with a minifying bundler like webpack or esbuild should now result in a smaller bundle.

## 3.0.0 (2021-01-23)

This release includes significant changes under the hood (such as a brand new parser!), but backwards compatibility has been a high priority. Most users should be able to upgrade without needing to make any changes (or with only minimal changes).

### Added

-   XML processing instructions are now included in parsed documents as `XmlProcessingInstruction` nodes (with the `type` value "pi"). Previously they were discarded.

-   A new `sortAttributes` option. When `true`, attributes will be sorted in alphabetical order in an element's `attributes` object (which is no longer the default behavior).

-   TypeScript type definitions. While parse-xml is still written in JavaScript, it now has TypeScript-friendly JSDoc comments throughout, with strict type checking enabled. These comments are now used to generate type definitions at build time.

### Changed

-   The minimum supported Node.js version is now 12.x, and the minimum supported ECMAScript version is ES2017. Extremely old browsers (like IE11) are no longer supported out of the box, but you can still transpile parse-xml yourself if you need to support old browsers.

-   The XML parser has been completely rewritten with the primary goals of improving robustness and safety.

    While the previous parser was good, it relied heavily on complex regular expressions. This helped keep it extremely small, but also left it open to the possibility of regex denial of service bugs when parsing unusual or maliciously crafted input.

    The new parser uses a less interesting but overall safer approach, and employs regular expressions only sparingly and in ways that aren't risky (they're now only used as performance optimizations rather than as the basis for the entire parser).

-   The `parseXml()` function now returns an `XmlDocument` instance instead of a plain object. Its properties are backwards compatible.

-   Other node types (elements, text nodes, CDATA nodes, and comments) are also now represented by class instances (`XmlElement`, `XmlText`, `XmlCdata`, and `XmlComment`) rather than plain objects. Their properties are all backwards compatible.

-   Attributes are no longer sorted alphabetically by name in an element's `attributes` object by default. They're now defined in the same order that they're encountered in the document being parsed, unless the `sortAttributes` parser option is `true`.

-   If the value returned by an optional `resolveUndefinedEntity` function is not a string, `null`, or `undefined`, a `TypeError` will now be thrown. If you don't pass a custom `resolveUndefinedEntity` function to `parseXml()`, then this change won't affect you.

-   Some error messages have been changed to improve clarity, and more helpful errors have been added in some scenarios that previously would have resulted in generic or less helpful errors.

-   The `browser` field in `package.json` has been removed and the `main` field now points both Node.js and browser bundlers to the same untranspiled CommonJS source.

    When bundled using your favorite bundler, parse-xml will work great in all modern browsers with no transpilation needed. If you don't want to use a bundler, you can still use the prepackaged UMD bundle at `dist/umd/parse-xml.min.js`, which provides a `parseXml` global.

## 2.0.4 (2020-05-01)

### Fixed

-   Extremely long attribute values no longer cause the parser to throw a "Maximum call stack size exceeded" `RangeError`. [#13] (@rossj)

[#13]:https://github.com/rgrove/parse-xml/pull/13

## 2.0.3 (2020-04-20)

### Fixed

-   Attribute values with many consecutive character references (such as `&lt;`) no longer cause the parser to hang. [#10] (@rossj)

[#10]:https://github.com/rgrove/parse-xml/pull/10

## 2.0.2 (2020-01-10)

### Fixed

-   Whitespace in attribute values is now normalized correctly. [#7]

    Previously, attribute values were normalized according to the rules for non-CDATA attributes, but this was incorrect and based on a misreading of the spec.

    Attribute values are now correctly parsed as CDATA, meaning that whitespace is not collapsed or trimmed and whitespace character entities are resolved to their respective characters rather than being normalized to spaces (which was incorrect even by the non-CDATA rules!).

[#7]:https://github.com/rgrove/parse-xml/pull/7

## 2.0.1 (2019-04-09)

### Fixed

-   A carriage return (`\r`) character that isn't followed by a line feed (`\n`) character is now [correctly normalized][xml-line-ends] to a line feed before parsing.

[xml-line-ends]:https://www.w3.org/TR/2008/REC-xml-20081126/#sec-line-ends

## 2.0.0 (2019-01-20)

### Added

-   There's a new minified UMD bundle at `dist/umd/parse-xml.min.js` in the npm package. This may be useful if you want to load parse-xml directly in a browser using a service like [unpkg](https://unpkg.com/@rgrove/parse-xml/dist/umd/parse-xml.min.js) or [jsDelivr](https://cdn.jsdelivr.net/npm/@rgrove/parse-xml/dist/umd/parse-xml.min.js).

### Changed

-   parse-xml no longer depends on CoreJS polyfills or the Babel runtime, which reduces the browser bundle size significantly. If you need to support older browsers, you should provide your own polyfills for `Object.assign()`, `Object.freeze()`, and `String.fromCodePoint()`.

-   The browser-friendly CommonJS build has moved from `dist/` to `dist/commonjs/` in the npm package.

## 1.1.1 (2017-09-20)

### Fixed

-   Attribute values are no longer truncated at the first `=` character.

## 1.1.0 (2017-09-10)

### Added

-   New parsing option `resolveUndefinedEntity`. [#2] ([@retorquere](https://github.com/retorquere))

[#2]:https://github.com/rgrove/parse-xml/pull/2

## 1.0.0 (2017-06-04)

-   Initial release.
