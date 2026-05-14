/**
 * Runs in page context. Read flag set by content script to avoid inline script CSP.
 * Must be loaded via <script src="chrome-extension://.../inject/proxy.js">.
 */
(function () {
  const enableStyleSheetsProxy = window.__darkreaderProxyEnable === true;
  delete window.__darkreaderProxyEnable;

  document.dispatchEvent(new CustomEvent("__darkreader__inlineScriptsAllowed"));
  const addRuleDescriptor = Object.getOwnPropertyDescriptor(CSSStyleSheet.prototype, "addRule");
  const insertRuleDescriptor = Object.getOwnPropertyDescriptor(CSSStyleSheet.prototype, "insertRule");
  const deleteRuleDescriptor = Object.getOwnPropertyDescriptor(CSSStyleSheet.prototype, "deleteRule");
  const removeRuleDescriptor = Object.getOwnPropertyDescriptor(CSSStyleSheet.prototype, "removeRule");
  const documentStyleSheetsDescriptor = enableStyleSheetsProxy
    ? Object.getOwnPropertyDescriptor(Document.prototype, "styleSheets")
    : null;
  const shouldWrapHTMLElement = [
    "baidu.com", "baike.baidu.com", "ditu.baidu.com", "map.baidu.com", "maps.baidu.com",
    "haokan.baidu.com", "pan.baidu.com", "passport.baidu.com", "tieba.baidu.com", "www.baidu.com",
  ].includes(location.hostname);
  const getElementsByTagNameDescriptor = shouldWrapHTMLElement
    ? Object.getOwnPropertyDescriptor(Element.prototype, "getElementsByTagName")
    : null;

  const cleanUp = function () {
    Object.defineProperty(CSSStyleSheet.prototype, "addRule", addRuleDescriptor);
    Object.defineProperty(CSSStyleSheet.prototype, "insertRule", insertRuleDescriptor);
    Object.defineProperty(CSSStyleSheet.prototype, "deleteRule", deleteRuleDescriptor);
    Object.defineProperty(CSSStyleSheet.prototype, "removeRule", removeRuleDescriptor);
    document.removeEventListener("__darkreader__cleanUp", cleanUp);
    document.removeEventListener("__darkreader__addUndefinedResolver", addUndefinedResolver);
    if (enableStyleSheetsProxy) {
      Object.defineProperty(Document.prototype, "styleSheets", documentStyleSheetsDescriptor);
    }
    if (shouldWrapHTMLElement) {
      Object.defineProperty(Element.prototype, "getElementsByTagName", getElementsByTagNameDescriptor);
    }
  };
  const addUndefinedResolver = function (e) {
    customElements.whenDefined(e.detail.tag).then(function () {
      document.dispatchEvent(new CustomEvent("__darkreader__isDefined", { detail: { tag: e.detail.tag } }));
    });
  };
  document.addEventListener("__darkreader__cleanUp", cleanUp);
  document.addEventListener("__darkreader__addUndefinedResolver", addUndefinedResolver);
  const updateSheetEvent = new Event("__darkreader__updateSheet");

  function proxyAddRule(selector, style, index) {
    addRuleDescriptor.value.call(this, selector, style, index);
    if (this.ownerNode && !this.ownerNode.classList.contains("darkreader")) {
      this.ownerNode.dispatchEvent(updateSheetEvent);
    }
    return -1;
  }
  function proxyInsertRule(rule, index) {
    const returnValue = insertRuleDescriptor.value.call(this, rule, index);
    if (this.ownerNode && !this.ownerNode.classList.contains("darkreader")) {
      this.ownerNode.dispatchEvent(updateSheetEvent);
    }
    return returnValue;
  }
  function proxyDeleteRule(index) {
    deleteRuleDescriptor.value.call(this, index);
    if (this.ownerNode && !this.ownerNode.classList.contains("darkreader")) {
      this.ownerNode.dispatchEvent(updateSheetEvent);
    }
  }
  function proxyRemoveRule(index) {
    removeRuleDescriptor.value.call(this, index);
    if (this.ownerNode && !this.ownerNode.classList.contains("darkreader")) {
      this.ownerNode.dispatchEvent(updateSheetEvent);
    }
  }
  function proxyDocumentStyleSheets() {
    const getCurrentValue = function () {
      const docSheets = documentStyleSheetsDescriptor.get.call(this);
      const filteredSheets = [].slice.call(docSheets).filter(function (styleSheet) {
        return !styleSheet.ownerNode.classList.contains("darkreader");
      });
      filteredSheets.item = function (item) { return filteredSheets[item]; };
      return Object.setPrototypeOf(filteredSheets, StyleSheetList.prototype);
    };
    let elements = getCurrentValue();
    const styleSheetListBehavior = { get: function (_, property) { return getCurrentValue()[property]; } };
    elements = new Proxy(elements, styleSheetListBehavior);
    return elements;
  }
  function proxyGetElementsByTagName(tagName) {
    if (tagName !== "style") {
      return getElementsByTagNameDescriptor.value.call(this, tagName);
    }
    const getCurrentElementValue = function () {
      const elements = getElementsByTagNameDescriptor.value.call(this, tagName);
      return Object.setPrototypeOf(
        [].slice.call(elements).filter(function (el) { return !el.classList.contains("darkreader"); }),
        NodeList.prototype
      );
    };
    let elements = getCurrentElementValue();
    const nodeListBehavior = { get: function (_, property) { return getCurrentElementValue()[Number(property) || property]; } };
    elements = new Proxy(elements, nodeListBehavior);
    return elements;
  }

  Object.defineProperty(CSSStyleSheet.prototype, "addRule", Object.assign({}, addRuleDescriptor, { value: proxyAddRule }));
  Object.defineProperty(CSSStyleSheet.prototype, "insertRule", Object.assign({}, insertRuleDescriptor, { value: proxyInsertRule }));
  Object.defineProperty(CSSStyleSheet.prototype, "deleteRule", Object.assign({}, deleteRuleDescriptor, { value: proxyDeleteRule }));
  Object.defineProperty(CSSStyleSheet.prototype, "removeRule", Object.assign({}, removeRuleDescriptor, { value: proxyRemoveRule }));
  if (enableStyleSheetsProxy) {
    Object.defineProperty(Document.prototype, "styleSheets", Object.assign({}, documentStyleSheetsDescriptor, { get: proxyDocumentStyleSheets }));
  }
  if (shouldWrapHTMLElement) {
    Object.defineProperty(Element.prototype, "getElementsByTagName", Object.assign({}, getElementsByTagNameDescriptor, { value: proxyGetElementsByTagName }));
  }
})();
