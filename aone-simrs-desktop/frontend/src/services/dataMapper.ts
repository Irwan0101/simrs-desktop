export function toCamelCase(obj: any): any {
  if (obj === null || obj === undefined || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(toCamelCase);
  return Object.keys(obj).reduce((acc, key) => {
    const camel = key.replace(/_([a-z])/g, (_, l) => l.toUpperCase());
    acc[camel] = toCamelCase(obj[key]);
    return acc;
  }, {} as Record<string, any>);
}

export function toSnakeCase(obj: any): any {
  if (obj === null || obj === undefined || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(toSnakeCase);
  return Object.keys(obj).reduce((acc, key) => {
    const snake = key.replace(/[A-Z]/g, l => '_' + l.toLowerCase());
    acc[snake] = toSnakeCase(obj[key]);
    return acc;
  }, {} as Record<string, any>);
}
