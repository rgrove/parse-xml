/**
 * An error that occurred while parsing XML.
 */
export class XmlError extends Error {
  /**
   * Character column at which this error occurred (1-based).
   */
  readonly column: number;

  /**
   * Short excerpt from the input string that contains the problem.
   */
  readonly excerpt: string;

  /**
   * Line number at which this error occurred (1-based).
   */
  readonly line: number;

  /**
   * Character position at which this error occurred relative to the beginning
   * of the input (0-based).
   */
  readonly pos: number;

  constructor(
    message: string,
    charIndex: number,
    xml: string,
  ) {
    let column = 1;
    let line = 1;
    let lineStart = 0;
    let offset = 0;

    // The scanner counts Unicode code points. Keep a separate UTF-16 offset
    // for slicing the input, since a character can span two code units.
    for (let i = 0; i < charIndex; ++i) {
      if (xml[offset] === '\n') {
        column = 1;
        line += 1;
        lineStart = ++offset;
      } else {
        column += 1;
        offset += (xml.codePointAt(offset) as number) > 65535 ? 2 : 1;
      }
    }

    // Split the line into code points so that truncating it can't split a
    // surrogate pair.
    let eol = xml.indexOf('\n', offset);
    let chars = [ ...xml.slice(lineStart, eol === -1 ? xml.length : eol) ];

    // Keep the excerpt below 50 chars, but always keep the error position in
    // view.
    let excerptStart = chars.length > 50 && column >= 40 ? column - 20 : 0;
    let excerpt = chars.slice(excerptStart, excerptStart + 50).join('');

    super(
      `${message} (line ${line}, column ${column})\n`
        + `  ${excerpt}\n`
        + ' '.repeat(column - excerptStart + 1) + '^\n',
    );

    this.column = column;
    this.excerpt = excerpt;
    this.line = line;
    this.name = 'XmlError';
    this.pos = charIndex;
  }
}
