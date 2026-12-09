import { visit, SKIP } from 'unist-util-visit';

// Paper features, added at build time (no client JS):
// - Each footnote also becomes a sidenote right after its reference. CSS shows sidenotes in the margin on wide
//   screens and the normal footnote list on narrow ones.
// - Every table is wrapped so it scrolls sideways on its own. A paragraph right after a table that starts with
//   "Table:" becomes its caption (the Pandoc convention).
// - An image alone in a paragraph becomes a figure; its title ("![alt](src "caption")") becomes the caption.

const el = (tagName, properties, children = []) => ({ type: 'element', tagName, properties, children });
const isEl = (node, tag) => node?.type === 'element' && (!tag || node.tagName === tag);
const isBlank = (node) => node.type === 'text' && !node.value.trim();
const PHRASING = new Set([
  'a', 'abbr', 'b', 'bdi', 'bdo', 'br', 'code', 'data', 'del', 'dfn', 'em', 'i', 'img', 'input', 'ins', 'kbd',
  'mark', 'math', 'q', 's', 'samp', 'small', 'span', 'strong', 'sub', 'sup', 'svg', 'time', 'u', 'var', 'wbr',
]);

const textOf = (node) =>
  node.type === 'text' ? node.value : (node.children ?? []).map(textOf).join('');

/** Only inline content can go inside a <p>, so a footnote with a list or code block stays a footnote only. */
const isPhrasing = (node) =>
  node.type === 'text' || (isEl(node) && PHRASING.has(node.tagName) && (node.children ?? []).every(isPhrasing));

function sidenotes(tree) {
  const notes = new Map();
  visit(tree, 'element', (node) => {
    if (node.tagName === 'li' && String(node.properties?.id ?? '').startsWith('user-content-fn-')) {
      notes.set(node.properties.id, node);
    }
  });
  if (notes.size === 0) return;

  visit(tree, 'element', (node, index, parent) => {
    if (node.tagName !== 'sup' || !parent || index === undefined) return;
    const ref = node.children.find((c) => isEl(c, 'a') && c.properties?.dataFootnoteRef !== undefined);
    if (!ref) return;
    const li = notes.get(String(ref.properties.href ?? '').slice(1));
    if (!li) return;

    // The note's paragraphs, minus the "back to text" link, joined with line breaks.
    const inline = [];
    for (const block of li.children.filter((c) => !isBlank(c))) {
      const parts = isEl(block, 'p') ? block.children : [block];
      const kept = parts.filter((c) => !(isEl(c, 'a') && c.properties?.dataFootnoteBackref !== undefined));
      if (inline.length) inline.push(el('br', {}));
      inline.push(...structuredClone(kept));
    }
    while (inline.length && inline.at(-1).type === 'text' && !inline.at(-1).value.trim()) inline.pop();
    if (!inline.every(isPhrasing)) return;

    const label = textOf(ref);
    const note = el('span', { className: ['sidenote'], role: 'note' }, [
      el('span', { className: ['sidenote-num'], ariaHidden: 'true' }, [{ type: 'text', value: label }]),
      { type: 'text', value: ' ' },
      ...inline,
    ]);
    node.properties = { ...node.properties, className: ['fn-ref'] };
    parent.children.splice(index + 1, 0, note);
    return [SKIP, index + 2];
  });
}

function tables(tree) {
  visit(tree, 'element', (node, index, parent) => {
    if (node.tagName !== 'table' || !parent || index === undefined) return;
    if (isEl(parent, 'div') && parent.properties?.className?.includes('table-scroll')) return;

    // Look past whitespace for a "Table: …" paragraph.
    let next = index + 1;
    while (parent.children[next] && isBlank(parent.children[next])) next++;
    const after = parent.children[next];
    let caption = null;
    if (isEl(after, 'p') && after.children[0]?.type === 'text' && /^Table:\s*/.test(after.children[0].value)) {
      const first = { ...after.children[0], value: after.children[0].value.replace(/^Table:\s*/, '') };
      caption = el('figcaption', {}, [first, ...after.children.slice(1)]);
      parent.children.splice(index + 1, next - index);
    }

    const scroll = el('div', { className: ['table-scroll'], tabIndex: 0 }, [node]);
    const figure = el('figure', { className: caption ? ['table', 'has-caption'] : ['table'] }, caption ? [scroll, caption] : [scroll]);
    parent.children[index] = figure;
    return SKIP;
  });
}

function figures(tree) {
  visit(tree, 'element', (node, index, parent) => {
    if (node.tagName !== 'p' || !parent || index === undefined) return;
    const kids = node.children.filter((c) => !isBlank(c));
    if (kids.length !== 1 || !isEl(kids[0], 'img')) return;
    const img = kids[0];
    const title = img.properties?.title;
    if (!title) return;
    delete img.properties.title;
    parent.children[index] = el('figure', { className: ['figure', 'has-caption'] }, [
      img,
      el('figcaption', {}, [{ type: 'text', value: String(title) }]),
    ]);
    return SKIP;
  });
}

export function rehypePaper() {
  return (tree) => {
    sidenotes(tree);
    tables(tree);
    figures(tree);
  };
}
