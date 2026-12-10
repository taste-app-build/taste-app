export const asset = (p: string) => import.meta.env.BASE_URL + p.replace(/^\//, '');
export const appUrl = () => window.location.origin + import.meta.env.BASE_URL;
