const read = () => {
  const [name = '', arg = ''] = location.hash.replace(/^#\/?/, '').split('/');
  return { name, arg };
};

export const route = $state(read());

addEventListener('hashchange', () => {
  Object.assign(route, read());
  scrollTo(0, 0);
});

export const go = (path: string) => {
  location.hash = `/${path}`;
};
