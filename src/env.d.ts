/// <reference types="vite/client" />
declare module "sql.js/dist/sql-wasm-browser.js" {
  import initSqlJs from "sql.js";
  export default initSqlJs;
}
declare const __APP_VERSION__: string;
