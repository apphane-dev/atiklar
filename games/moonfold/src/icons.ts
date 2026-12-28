const paths: Record<string, string> = {
  moon: 'M6 1h3v1H7v2H5v5h1v2h2v1h5v-2h2v3h-2v2H5v-1H3v-2H1V6h1V4h2V2h2zM12 1h1v2h2v1h-2v2h-1V4h-2V3h2zM8 7h2v2H8z',
  star: 'M7 0h2v4h2v2h2v1h3v2h-3v1h-2v2H9v4H7v-4H5v-2H3V9H0V7h3V6h2V4h2z',
  menu: 'M1 2h14v2H1zM1 7h14v2H1zM1 12h14v2H1z',
  sound:
    'M1 6h3V4h2V2h2v12H6v-2H4v-2H1zM10 5h2v6h-2zM12 2h2v2h-2zM14 4h2v8h-2zM12 12h2v2h-2z',
  mute: 'M1 6h3V4h2V2h2v12H6v-2H4v-2H1zM10 5h2v2h-2zM14 5h2v2h-2zM12 7h2v2h-2zM10 9h2v2h-2zM14 9h2v2h-2z',
  restart:
    'M2 1h2v3h2V2h6v2h2v2h1v6h-2v2H5v-2H3v-2h2v1h2v1h5V6h-2V4H7v2H5v1h3v2H1V1z',
  hint: 'M4 1h8v2h2v5h-2v2H9v1H7V8h3V7h2V4h-2V3H6v1H5v2H2V3h2zM7 13h2v2H7z',
  left: 'M7 2h2v2H7v2H5v1h10v2H5v1h2v2h2v2H7v-2H5v-2H3V9H1V7h2V6h2V4h2z',
  fold: 'M7 0h2v2h2v2h2v1H3V4h2V2h2zM0 7h16v2H0zM3 11h10v1h-2v2H9v2H7v-2H5v-2H3z',
  potion:
    'M5 0h6v2h-1v3h2v2h2v7h-2v2H4v-2H2V7h2V5h2V2H5zM7 2v4H5v2H4v3h2V9h6V8h-1V6H9V2z',
  portal:
    'M6 0h4v1h2v2h2v10h-2v2h-2v1H6v-1H4v-2H2V3h2V1h2zM6 2v2H4v8h2v2h4v-2h2V4h-2V2zM7 5h2v6H7z',
}
export function icon(name: string) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill-rule="evenodd" ' +
    (name === 'right' ? 'transform="translate(16 0) scale(-1 1)"' : '') +
    ' d="' +
    paths[name === 'right' ? 'left' : name] +
    '"/></svg>'
  )
}
