import "./chunk-SHOKLKMI.js";
import "./chunk-GDDAIF5A.js";
import "./chunk-SWBIMYCT.js";
import "./chunk-CGXHVTOC.js";
import "./chunk-FKPJKRK3.js";
import "./chunk-QJUDDS4R.js";
import "./chunk-JTTPL7FJ.js";
import {
  LitElement,
  css,
  customElement,
  html
} from "./chunk-QBXG3POA.js";
import "./chunk-HMQODZAK.js";
import "./chunk-7U52F6SP.js";
import "./chunk-LE3WJJ2W.js";
import "./chunk-XQONKABD.js";
import "./chunk-MEWPBH2K.js";
import "./chunk-UE3UG3TG.js";
import "./chunk-KMF53VRT.js";
import "./chunk-LKUFLUGJ.js";
import "./chunk-MVEJMUOB.js";

// node_modules/@reown/appkit-scaffold-ui/dist/esm/src/views/w3m-transactions-view/styles.js
var styles_default = css`
  :host > wui-flex:first-child {
    height: 500px;
    overflow-y: auto;
    overflow-x: hidden;
    scrollbar-width: none;
  }

  :host > wui-flex:first-child::-webkit-scrollbar {
    display: none;
  }
`;

// node_modules/@reown/appkit-scaffold-ui/dist/esm/src/views/w3m-transactions-view/index.js
var __decorate = function(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var W3mTransactionsView = class W3mTransactionsView2 extends LitElement {
  render() {
    return html`
      <wui-flex flexDirection="column" .padding=${["0", "3", "3", "3"]} gap="3">
        <w3m-activity-list page="activity"></w3m-activity-list>
      </wui-flex>
    `;
  }
};
W3mTransactionsView.styles = styles_default;
W3mTransactionsView = __decorate([
  customElement("w3m-transactions-view")
], W3mTransactionsView);
export {
  W3mTransactionsView
};
//# sourceMappingURL=transactions-A3YM4NBZ.js.map
