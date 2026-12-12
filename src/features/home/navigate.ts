import { router, type Href } from 'expo-router';

type Params = Record<string, string>;

/** Index screens live at their folder URL. The generated route types currently append `/index`. */
export function pushRoute(pathname: string, params?: Params) {
  if (params) {
    router.push({ pathname, params } as Href);
    return;
  }
  router.push(pathname as Href);
}
