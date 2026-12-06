export type CsvValue=string|number|null|undefined;
export function escapeCsvCell(value:CsvValue):string{
  let text=String(value??'');
  if(/^[\s\u0000-\u001f]*[=+\-@]/.test(text))text=`'${text}`;
  return `"${text.replace(/"/g,'""')}"`;
}
export function buildCsv(rows:CsvValue[][]):string{
  return `\ufeff${rows.map(row=>row.map(escapeCsvCell).join(',')).join('\r\n')}`;
}
export function downloadCsv(filename:string,rows:CsvValue[][]):void{
  const url=URL.createObjectURL(new Blob([buildCsv(rows)],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download=filename;link.click();URL.revokeObjectURL(url);
}
