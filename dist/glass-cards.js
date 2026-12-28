var p = /* @__PURE__ */ new Set([
	"light",
	"switch",
	"fan",
	"input_boolean"
]), re = /* @__PURE__ */ new Set([
	"on",
	"open",
	"opening",
	"unlocked",
	"home",
	"playing",
	"heating",
	"cooling",
	"cleaning",
	"active"
]), et = /^[a-z0-9_]+\.[a-z0-9_]+$/, tt = 10;
function i(e) {
	return typeof e == "string" && et.test(e);
}
function a(e) {
	return e.split(".", 1)[0];
}
function o(e) {
	return !e || e.state === "unavailable" || e.state === "unknown";
}
function s(e, t) {
	if (!t) return "";
	if (t.state === "unavailable") return "Indisponível";
	if (t.state === "unknown") return "Desconhecido";
	if (typeof e?.formatEntityState == "function") return e.formatEntityState(t);
	let n = t.attributes?.unit_of_measurement;
	return n ? `${t.state} ${n}` : t.state;
}
function c(e, t) {
	return t?.name || e?.attributes?.friendly_name || t?.entity || "";
}
function l(e, t, n = {}) {
	e.dispatchEvent(new CustomEvent(t, {
		detail: n,
		bubbles: !0,
		composed: !0
	}));
}
function u(e, t) {
	l(e, "hass-more-info", { entityId: t });
}
function d(e, t) {
	return e.callService("homeassistant", "toggle", { entity_id: t });
}
function f({ onTap: e, onHold: t }) {
	let n, r = !1, i = 0, a = 0, o = () => {
		clearTimeout(n), n = void 0;
	};
	return {
		cancel: o,
		pointerdown(e) {
			e.button || (r = !1, i = e.clientX ?? 0, a = e.clientY ?? 0, o(), n = setTimeout(() => {
				n = void 0, r = !0, t(e);
			}, 500));
		},
		pointermove(e) {
			if (n === void 0) return;
			let t = (e.clientX ?? 0) - i, r = (e.clientY ?? 0) - a;
			Math.hypot(t, r) > tt && o();
		},
		pointerup: o,
		pointercancel() {
			o(), r = !1;
		},
		pointerleave: o,
		contextmenu(e) {
			e.preventDefault(), o(), r || t(e);
		},
		click(t) {
			o(), r ? r = !1 : e(t);
		}
	};
}
function e(e, t, { name: n, description: r }) {
	customElements.get(e) || customElements.define(e, t);
	let i = window.customCards ??= [];
	i.some((t) => t.type === e) || i.push({
		type: e,
		name: n,
		description: r,
		preview: !0
	});
}
// node_modules/@lit/reactive-element/css-tag.js
var m = globalThis, h = m.ShadowRoot && (m.ShadyCSS === void 0 || m.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, g = Symbol(), ee = /* @__PURE__ */ new WeakMap(), te = class {
	constructor(e, t, n) {
		if (this._$cssResult$ = !0, n !== g) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, t = this.t;
		if (h && e === void 0) {
			let n = t !== void 0 && t.length === 1;
			n && (e = ee.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), n && ee.set(t, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, ne = (e) => new te(typeof e == "string" ? e : e + "", void 0, g), t = (e, ...t) => new te(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, g), ie = (e, t) => {
	if (h) e.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let n of t) {
		let t = document.createElement("style"), r = m.litNonce;
		r !== void 0 && t.setAttribute("nonce", r), t.textContent = n.cssText, e.appendChild(t);
	}
}, ae = h ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return ne(t);
})(e) : e, 
// node_modules/@lit/reactive-element/reactive-element.js
{ is: oe, defineProperty: se, getOwnPropertyDescriptor: ce, getOwnPropertyNames: le, getOwnPropertySymbols: ue, getPrototypeOf: de } = Object, n = globalThis, r = n.trustedTypes, nt = r ? r.emptyScript : "", rt = n.reactiveElementPolyfillSupport, _ = (e, t) => e, v = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? nt : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, it = (e, t) => !oe(e, t), at = {
	attribute: !0,
	type: String,
	converter: v,
	reflect: !1,
	useDefault: !1,
	hasChanged: it
};
Symbol.metadata ??= Symbol("metadata"), n.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var y = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = at) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && se(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = ce(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? at;
	}
	static _$Ei() {
		if (this.hasOwnProperty(_("elementProperties"))) return;
		let e = de(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(_("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(_("properties"))) {
			let e = this.properties, t = [...le(e), ...ue(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(1 / 0).reverse());
			for (let e of n) t.unshift(ae(e));
		} else e !== void 0 && t.push(ae(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
	}
	addController(e) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
	}
	removeController(e) {
		this._$EO?.delete(e);
	}
	_$E_() {
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return ie(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? v : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? v : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? it)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			(e = this.shouldUpdate(t)) ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(e) {
		return !0;
	}
	update(e) {
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[_("elementProperties")] = /* @__PURE__ */ new Map(), y[_("finalized")] = /* @__PURE__ */ new Map(), rt?.({ ReactiveElement: y }), (n.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var b = globalThis, ot = (e) => e, x = b.trustedTypes, st = x ? x.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, S = "$lit$", C = `lit$${Math.random().toFixed(9).slice(2)}$`, w = "?" + C, ct = `<${w}>`, T = document, E = () => T.createComment(""), D = (e) => e === null || typeof e != "object" && typeof e != "function", O = Array.isArray, lt = (e) => O(e) || typeof e?.[Symbol.iterator] == "function", k = "[ 	\n\f\r]", A = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ut = /-->/g, dt = />/g, j = RegExp(`>|${k}(?:([^\\s"'>=/]+)(${k}*=${k}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), en = /'/g, tn = /"/g, nn = /^(?:script|style|textarea|title)$/i, rn = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), M = rn(1), an = rn(2), N = Symbol.for("lit-noChange"), P = Symbol.for("lit-nothing"), on = /* @__PURE__ */ new WeakMap(), F = T.createTreeWalker(T, 129);
function sn(e, t) {
	if (!O(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return st === void 0 ? t : st.createHTML(t);
}
var I = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = A;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, (c = o.exec(n)) !== null);) u = o.lastIndex, o === A ? c[1] === "!--" ? o = ut : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = j) : (nn.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = j) : o = dt : o === j ? c[0] === ">" ? (o = i ?? A, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? j : c[3] === "\"" ? tn : en) : o === tn || o === en ? o = j : o === ut || o === dt ? o = A : (o = j, i = void 0);
		let d = o === j && e[t + 1].startsWith("/>") ? " " : "";
		a += o === A ? n + ct : l >= 0 ? (r.push(s), n.slice(0, l) + S + n.slice(l) + C + d) : n + C + (l === -2 ? t : d);
	}
	return [sn(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, L = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = I(t, n);
		if (this.el = e.createElement(l, r), F.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = F.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(S)) {
					let t = u[o++], n = i.getAttribute(e).split(C), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? ln : r[1] === "?" ? un : r[1] === "@" ? dn : B
					}), i.removeAttribute(e);
				} else e.startsWith(C) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (nn.test(i.tagName)) {
					let e = i.textContent.split(C), t = e.length - 1;
					if (t > 0) {
						i.textContent = x ? x.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], E()), F.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], E());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === w) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(C, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += C.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = T.createElement("template");
		return n.innerHTML = e, n;
	}
};
function R(e, t, n = e, r) {
	if (t === N) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = D(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e))._$AT(e, n, r), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = R(e, i._$AS(e, t.values), i, r)), t;
}
var cn = class {
	constructor(e, t) {
		this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(e) {
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? T).importNode(t, !0);
		F.currentNode = r;
		let i = F.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new z(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new er(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = F.nextNode(), a++);
		}
		return F.currentNode = T, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, z = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = P, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = R(this, e, t), D(e) ? e === P || e == null || e === "" ? (this._$AH !== P && this._$AR(), this._$AH = P) : e !== this._$AH && e !== N && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? lt(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== P && D(this._$AH) ? this._$AA.nextSibling.data = e : this.T(T.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = L.createElement(sn(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new cn(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = on.get(e.strings);
		return t === void 0 && on.set(e.strings, t = new L(e)), t;
	}
	k(t) {
		O(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(E()), this.O(E()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = ot(e).nextSibling;
			ot(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, B = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = P, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = P;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = R(this, e, t, 0), (a = !D(e) || e !== this._$AH && e !== N) && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) (s = R(this, r[n + o], t, o)) === N && (s = this._$AH[o]), a ||= !D(s) || s !== this._$AH[o], s === P ? e = P : e !== P && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === P ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, ln = class extends B {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === P ? void 0 : e;
	}
}, un = class extends B {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== P);
	}
}, dn = class extends B {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = R(this, e, t, 0) ?? P) === N) return;
		let n = this._$AH, r = e === P && n !== P || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== P && (n === P || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, er = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		R(this, e);
	}
}, tr = {
	M: S,
	P: C,
	A: w,
	C: 1,
	L: I,
	R: cn,
	D: lt,
	V: R,
	I: z,
	H: B,
	N: un,
	U: dn,
	B: ln,
	F: er
};
(0, b.litHtmlPolyfillSupport)?.(L, z), (b.litHtmlVersions ??= []).push("3.3.3");
var nr = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new z(t.insertBefore(E(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, 
// node_modules/lit-element/lit-element.js
V = globalThis, H = class extends y {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = nr(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return N;
	}
};
H._$litElement$ = !0, H.finalized = !0, V.litElementHydrateSupport?.({ LitElement: H }), (0, V.litElementPolyfillSupport)?.({ LitElement: H }), (V.litElementVersions ??= []).push("4.2.2");
// node_modules/lit-html/directive.js
var rr = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, ir = class {
	constructor(e) {}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AT(e, t, n) {
		this._$Ct = e, this._$AM = t, this._$Ci = n;
	}
	_$AS(e, t) {
		return this.update(e, t);
	}
	update(e, t) {
		return this.render(...t);
	}
}, 
// node_modules/lit-html/directive-helpers.js
{ I: ar } = tr, or = (e) => e, sr = () => document.createComment(""), U = (e, t, n) => {
	let r = e._$AA.parentNode, i = t === void 0 ? e._$AB : t._$AA;
	if (n === void 0) n = new ar(r.insertBefore(sr(), i), r.insertBefore(sr(), i), e, e.options);
	else {
		let t = n._$AB.nextSibling, a = n._$AM, o = a !== e;
		if (o) {
			let t;
			n._$AQ?.(e), n._$AM = e, n._$AP !== void 0 && (t = e._$AU) !== a._$AU && n._$AP(t);
		}
		if (t !== i || o) {
			let e = n._$AA;
			for (; e !== t;) {
				let t = or(e).nextSibling;
				or(r).insertBefore(e, i), e = t;
			}
		}
	}
	return n;
}, W = (e, t, n = e) => (e._$AI(t, n), e), cr = {}, lr = (e, t = cr) => e._$AH = t, G = (e) => {
	e._$AR(), e._$AA.remove();
}, 
// node_modules/lit-html/directives/repeat.js
ur = (e, t, n) => {
	let r = /* @__PURE__ */ new Map();
	for (let i = t; i <= n; i++) r.set(e[i], i);
	return r;
}, dr = ((e) => (...t) => ({
	_$litDirective$: e,
	values: t
}))(class extends ir {
	constructor(e) {
		if (super(e), e.type !== rr.CHILD) throw Error("repeat() can only be used in text expressions");
	}
	dt(e, t, n) {
		let r;
		n === void 0 ? n = t : t !== void 0 && (r = t);
		let i = [], a = [], o = 0;
		for (let t of e) i[o] = r ? r(t, o) : o, a[o] = n(t, o), o++;
		return {
			values: a,
			keys: i
		};
	}
	render(e, t, n) {
		return this.dt(e, t, n).values;
	}
	update(e, [t, n, r]) {
		let i = e._$AH, { values: a, keys: o } = this.dt(t, n, r);
		if (!Array.isArray(i)) return this.ut = o, a;
		let s = this.ut ??= [], c = [], l, u, d = 0, f = i.length - 1, p = 0, m = a.length - 1;
		for (; d <= f && p <= m;) if (i[d] === null) d++;
		else if (i[f] === null) f--;
		else if (s[d] === o[p]) c[p] = W(i[d], a[p]), d++, p++;
		else if (s[f] === o[m]) c[m] = W(i[f], a[m]), f--, m--;
		else if (s[d] === o[m]) c[m] = W(i[d], a[m]), U(e, c[m + 1], i[d]), d++, m--;
		else if (s[f] === o[p]) c[p] = W(i[f], a[p]), U(e, i[d], i[f]), f--, p++;
		else if (l === void 0 && (l = ur(o, p, m), u = ur(s, d, f)), l.has(s[d])) {
			if (l.has(s[f])) {
				let t = u.get(o[p]), n = t === void 0 ? null : i[t];
				if (n === null) {
					let t = U(e, i[d]);
					W(t, a[p]), c[p] = t;
				} else c[p] = W(n, a[p]), U(e, i[d], n), i[t] = null;
				p++;
			} else G(i[f]), f--;
		} else G(i[d]), d++;
		for (; p <= m;) {
			let t = U(e, c[m + 1]);
			W(t, a[p]), c[p++] = t;
		}
		for (; d <= f;) {
			let e = i[d++];
			e !== null && G(e);
		}
		return this.ut = o, lr(e, c), N;
	}
}), 
// src/styles.ts
K = t`
  :host {
    display: block;
    height: 100%;
    --_glass-bg: var(--glass-bg, rgba(255, 255, 255, 0.55));
    --_glass-blur: var(--glass-blur, 16px);
    --_glass-border: var(--glass-border, rgba(255, 255, 255, 0.4));
    --_glass-radius: var(--glass-radius, 16px);
  }

  :host([dark]) {
    --_glass-bg: var(--glass-bg, rgba(24, 26, 32, 0.55));
    --_glass-border: var(--glass-border, rgba(255, 255, 255, 0.14));
  }

  .glass {
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    margin: 0;
    font: inherit;
    text-align: start;
    color: var(--primary-text-color, #212121);
    background: var(--_glass-bg);
    -webkit-backdrop-filter: blur(var(--_glass-blur));
    backdrop-filter: blur(var(--_glass-blur));
    border: 1px solid var(--_glass-border);
    border-radius: var(--_glass-radius);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  }

  button.glass {
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
    transition:
      transform 120ms ease,
      box-shadow 120ms ease,
      background-color 200ms ease;
  }

  button.glass:hover {
    box-shadow: 0 6px 24px rgba(0, 0, 0, 0.14);
  }

  button.glass:active {
    transform: scale(0.98);
  }

  button.glass:focus-visible {
    outline: 2px solid var(--primary-color, #03a9f4);
    outline-offset: 2px;
  }

  .unavailable {
    opacity: 0.55;
  }

  .secondary {
    color: var(--secondary-text-color, #727272);
  }

  .warning {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    color: var(--error-color, #db4437);
    overflow-wrap: anywhere;
  }

  @media (prefers-reduced-motion: reduce) {
    button.glass,
    .animated {
      transition: none !important;
      animation: none !important;
    }

    button.glass:active {
      transform: none;
    }
  }
`, q = t`
  /* Vidro no estilo iOS: mais desfoque e saturação, cantos contínuos e
     um brilho especular na borda superior. */
  .tile {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: space-between;
    gap: 14px;
    min-height: 120px;
    padding: 16px;
    overflow: hidden;
    border-radius: var(--glass-radius, 26px);
    -webkit-backdrop-filter: blur(var(--glass-blur, 28px)) saturate(180%);
    backdrop-filter: blur(var(--glass-blur, 28px)) saturate(180%);
    --_tile-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.55), inset 0 -1px 0 rgba(255, 255, 255, 0.1),
      inset 0 0 0 0.5px rgba(255, 255, 255, 0.18);
    box-shadow:
      var(--_tile-shadow),
      0 8px 32px rgba(0, 0, 0, 0.12);
    --_tile-ease: cubic-bezier(0.22, 1, 0.36, 1);
    transition:
      transform 450ms var(--_tile-ease),
      box-shadow 450ms var(--_tile-ease),
      background-color 400ms ease,
      opacity 400ms ease;
    will-change: transform;
  }

  :host([dark]) .tile {
    --_tile-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.22), inset 0 -1px 0 rgba(255, 255, 255, 0.04),
      inset 0 0 0 0.5px rgba(255, 255, 255, 0.08);
  }

  /* Reflexo diagonal suave sobre o vidro. */
  .tile::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.28) 0%,
      rgba(255, 255, 255, 0.06) 38%,
      transparent 60%
    );
    pointer-events: none;
    opacity: 0.8;
    transition: opacity 450ms var(--_tile-ease);
  }

  :host([dark]) .tile::before {
    opacity: 0.35;
  }

  /* Hover só onde existe mouse: no toque ele ficaria "preso" após o tap. */
  button.glass.tile:hover {
    box-shadow:
      var(--_tile-shadow),
      0 8px 32px rgba(0, 0, 0, 0.12);
  }

  @media (hover: hover) {
    button.glass.tile:hover {
      transform: translateY(-2px);
      box-shadow:
        var(--_tile-shadow),
        0 14px 40px rgba(0, 0, 0, 0.16);
    }

    button.glass.tile:hover::before {
      opacity: 1;
    }

    :host([dark]) button.glass.tile:hover::before {
      opacity: 0.5;
    }
  }

  /* Pressionar: afunda rápido e volta devagar, com a curva do repouso. */
  button.glass.tile:active {
    transform: scale(0.97);
    box-shadow:
      var(--_tile-shadow),
      0 4px 16px rgba(0, 0, 0, 0.1);
    transition-duration: 140ms, 140ms, 400ms, 400ms;
  }

  .text {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 2px;
    width: 100%;
    min-width: 0;
    line-height: 1.25;
  }

  .name,
  .state {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .name {
    font-size: 16px;
    font-weight: 600;
    letter-spacing: -0.01em;
  }

  .state {
    font-size: 13px;
    font-weight: 500;
  }

  @media (prefers-reduced-motion: reduce) {
    button.glass.tile:hover,
    button.glass.tile:active {
      transform: none;
    }

    .tile::before {
      transition: none;
    }
  }
`, 
// src/cards/glass-camera.ts
J, ei = 1e4, ti = 3e4, ni = "webrtc,mse,hls,mjpeg", ri = {
	speed: .5,
	duration: .5
}, ii = "/media/cameras", ai = 30, oi = 5e3, si = 2, ci = "webrtc-camera", li = {
	entity: "Câmera",
	name: "Nome",
	show_state: "Mostrar estado"
};
function ui(e, t, n, r) {
	e.width = n, e.height = r, e.getContext("2d")?.drawImage(t, 0, 0, n, r);
}
var di = [
	{
		cls: "up",
		label: "Mover para cima",
		data: { tilt: "UP" }
	},
	{
		cls: "left",
		label: "Mover para a esquerda",
		data: { pan: "LEFT" }
	},
	{
		cls: "right",
		label: "Mover para a direita",
		data: { pan: "RIGHT" }
	},
	{
		cls: "down",
		label: "Mover para baixo",
		data: { tilt: "DOWN" }
	}
], Y = (e) => !!e && typeof e == "object" && !Array.isArray(e), ea = {
	tap: { action: "live" },
	hold: { action: "more-info" }
};
function ta(e, t) {
	if (t != null) {
		if (!Y(t) || typeof t.action != "string" || !t.action) throw Error(`glass-camera: "${e}" deve conter "action", como "navigate".`);
		if (t.entity !== void 0 && !i(t.entity)) throw Error(`glass-camera: "${e}.entity" deve ter o formato dominio.nome.`);
		if (t.action === "toggle" && !t.entity) throw Error(`glass-camera: "${e}" com "toggle" precisa de "entity", como switch.portao.`);
		if (t.action === "navigate" && typeof t.navigation_path != "string") throw Error(`glass-camera: "${e}" com "navigate" precisa de "navigation_path".`);
	}
}
var na = 520, ra = "cubic-bezier(0.22, 1, 0.36, 1)";
function ia(e, t = /* @__PURE__ */ new Date()) {
	let n = (e) => String(e).padStart(2, "0"), r = `${t.getFullYear()}${n(t.getMonth() + 1)}${n(t.getDate())}`, i = `${n(t.getHours())}${n(t.getMinutes())}${n(t.getSeconds())}`;
	return `${e.split(".")[1]}_${r}_${i}`;
}
var X = (e) => Y(e) && typeof e.message == "string" && e.message || "erro desconhecido", Z = (e) => e.stopPropagation(), aa = class extends H {
	static getStubConfig(e, t = [], n = []) {
		return {
			entity: [...t, ...n].find((e) => a(e) === "camera") ?? "",
			show_state: !0
		};
	}
	static getConfigForm() {
		return {
			schema: [
				{
					name: "entity",
					required: !0,
					selector: { entity: { domain: "camera" } }
				},
				{
					name: "name",
					selector: { text: {} }
				},
				{
					name: "show_state",
					selector: { boolean: {} }
				}
			],
			computeLabel: (e) => li[e.name]
		};
	}
	constructor() {
		super(), this._closing = !1, this._hadMotion = !1, this._inView = !0, this._lastRefresh = 0, this._refreshIfStale = () => {
			Date.now() - this._lastRefresh >= 1e4 && this._refresh();
		}, this._requestClose = (e) => {
			let t = this.renderRoot.querySelector("dialog");
			if (!t?.open || (e?.preventDefault(), this._closing)) return;
			this._closing = !0;
			let n = this._morph(t, "close");
			n ? n.onfinish = () => t.close() : t.close();
		}, this._handleDialogClose = () => {
			this._closeLive(), this._refreshIfStale();
		}, this._frames = [], this._open = !1, this._busy = !1, this._recording = !1, this._press = f({
			onTap: () => this._runAction("tap"),
			onHold: () => this._runAction("hold")
		});
	}
	setConfig(e) {
		if (!Y(e)) throw Error("glass-camera: configuração inválida.");
		let { entity: t, live: n, ptz: r } = e;
		if (!t) throw Error("glass-camera: a opção \"entity\" é obrigatória.");
		if (!i(t) || a(t) !== "camera") throw Error(`glass-camera: "entity" deve ter o formato camera.nome (recebido: ${String(t)}).`);
		if (n != null) {
			if (!Y(n)) throw Error("glass-camera: \"live\" deve conter as opções \"mode\" e \"muted\".");
			if (n.mode !== void 0 && (typeof n.mode != "string" || !n.mode.trim())) throw Error("glass-camera: \"live.mode\" deve ser um texto, como \"webrtc,mse\".");
		}
		if (r != null && typeof r != "boolean") {
			if (!Y(r)) throw Error("glass-camera: \"ptz\" deve ser false ou conter \"speed\" e \"duration\".");
			for (let e of ["speed", "duration"]) {
				let t = r[e];
				if (t !== void 0 && (typeof t != "number" || !(t > 0 && t <= 1))) throw Error(`glass-camera: "ptz.${e}" deve ser um número maior que 0 e até 1.`);
			}
		}
		let { motion: o, privacy: s, record: c, media_path: l } = e;
		if (o != null && o !== !1 && !(Array.isArray(o) ? o : [o]).every(i)) throw Error("glass-camera: \"motion\" deve ser false, um sensor ou uma lista de sensores.");
		if (s != null && (!i(s) || !p.has(a(s)))) throw Error("glass-camera: \"privacy\" deve ser um interruptor, como switch.nome.");
		if (Y(c) && c.duration !== void 0) {
			let { duration: e } = c;
			if (typeof e != "number" || !(e >= 1 && e <= 3600)) throw Error("glass-camera: \"record.duration\" deve ser de 1 a 3600 segundos.");
		}
		if (l != null && (typeof l != "string" || !/^\/[\w\-./ ]+$/.test(l))) throw Error("glass-camera: \"media_path\" deve ser uma pasta, como /media/cameras.");
		ta("tap_action", e.tap_action), ta("hold_action", e.hold_action), this._config && this._config.entity !== t && (this._frames = [], this._lastRefresh = 0), this._closeLive(), this._config = { ...e };
	}
	getCardSize() {
		return 2;
	}
	getGridOptions() {
		return {
			columns: 6,
			rows: 2,
			min_columns: 3,
			min_rows: 2
		};
	}
	connectedCallback() {
		super.connectedCallback(), this._timer = setInterval(() => this._refresh(), ei), document.addEventListener("visibilitychange", this._refreshIfStale), typeof IntersectionObserver < "u" && (this._observer = new IntersectionObserver((e) => {
			this._inView = e[e.length - 1].isIntersecting, this._refreshIfStale();
		}), this._observer.observe(this)), this._refreshIfStale();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), clearInterval(this._timer), clearTimeout(this._noticeTimer), this._notice = void 0, document.removeEventListener("visibilitychange", this._refreshIfStale), this._observer?.disconnect(), this._observer = void 0, this._inView = !0, this._press.cancel(), this._closeLive();
	}
	shouldUpdate(e) {
		if ([...e.keys()].some((e) => e !== "hass")) return !0;
		let t = e.get("hass");
		return !t || !this._config || this._open ? !0 : [
			this._config.entity,
			this._config.privacy,
			...this._motionIds
		].some((e) => !!e && t.states?.[e] !== this.hass?.states?.[e]) || t.themes?.darkMode !== this.hass?.themes?.darkMode || t.locale !== this.hass?.locale;
	}
	willUpdate() {
		this.toggleAttribute("dark", !!this.hass?.themes?.darkMode);
		let e = this._motion;
		(!this._lastRefresh || e && !this._hadMotion) && this._refresh(), this._hadMotion = e, this._private ? (this._frames = [], this._glow = void 0, this._lastRefresh = 0, this._player && this._dropPlayer()) : this._open && !this._player && (this._player = this._createPlayer()), this._player && (this._player.hass = this.hass);
	}
	updated() {
		let e = this.renderRoot.querySelector("dialog");
		e && !e.open && !this._closing && (e.showModal(), e.focus(), this._morph(e, "open"));
	}
	get _stateObj() {
		let e = this._config?.entity;
		return e ? this.hass?.states?.[e] : void 0;
	}
	get _private() {
		let e = this._config?.privacy;
		return !!e && this.hass?.states?.[e]?.state === "on";
	}
	get _motionIds() {
		let { motion: e, entity: t } = this._config ?? {};
		if (e === !1 || !t) return [];
		if (e) return Array.isArray(e) ? e : [e];
		let n = this.hass?.entities, r = n?.[t]?.device_id;
		if (!n || !r) return [];
		if (this._autoMotion?.entities !== n || this._autoMotion.entity !== t) {
			let e = Object.keys(n).filter((e) => e.startsWith("binary_sensor.") && n[e]?.device_id === r);
			this._autoMotion = {
				entities: n,
				entity: t,
				ids: e
			};
		}
		return this._autoMotion.ids.filter((e) => this.hass?.states?.[e]?.attributes?.device_class === "motion");
	}
	get _motion() {
		return this._motionIds.some((e) => this.hass?.states?.[e]?.state === "on");
	}
	_snapshotUrl() {
		let e = this._stateObj?.attributes?.entity_picture;
		if (typeof e == "string" && e) return `${e}${e.includes("?") ? "&" : "?"}_ts=${Date.now()}`;
	}
	_refresh() {
		if (this._open || document.hidden || !this._inView || this._private || o(this._stateObj)) return;
		let e = Date.now();
		if (this._frames.some((t) => !t.ready && e - t.startedAt < ti)) return;
		let t = this._snapshotUrl();
		if (!t) return;
		this._lastRefresh = e;
		let n = this._frames.filter((e) => e.ready).slice(-1);
		this._frames = [...n, {
			url: t,
			startedAt: e,
			ready: !1
		}];
	}
	_frameLoaded(e, t) {
		this._private || (this._glow ??= document.createElement("canvas"), ui(this._glow, t, 32, 18), this._frames = this._frames.map((t) => t.url === e ? {
			...t,
			ready: !0
		} : t));
	}
	_frameFailed(e) {
		this._frames = this._frames.filter((t) => t.url !== e);
	}
	_action(e) {
		return this._config?.[`${e}_action`] ?? ea[e];
	}
	_runAction(e) {
		if (!this._config || !this._stateObj) return;
		let t = this._action(e);
		if (t.action === "none") return;
		if (t.action === "live") {
			this._openLive();
			return;
		}
		let n = t.entity ?? this._config.entity;
		t.action === "more-info" ? u(this, n) : l(this, "hass-action", {
			config: {
				entity: n,
				[`${e}_action`]: t
			},
			action: e
		});
	}
	_openLive() {
		o(this._stateObj) ? this._openMoreInfo() : (this._player = this._private ? void 0 : this._createPlayer(), this._still = this._createStill(), this._closing = !1, this._open = !0);
	}
	_openMoreInfo() {
		this._stateObj && this._config && u(this, this._config.entity);
	}
	_createPlayer() {
		if (!customElements.get(ci)) return;
		let { entity: e, live: t } = this._config, n = document.createElement(ci);
		return n.setConfig({
			entity: e,
			mode: t?.mode ?? ni,
			muted: t?.muted ?? !0,
			ui: !0,
			intersection: 0,
			style: "ha-card { display: block; border: 0; border-radius: 0; box-shadow: none; background: none; } .player { background: none; }"
		}), n.hass = this.hass, n;
	}
	_createStill() {
		let e = [...this.renderRoot.querySelectorAll(".snapshot.ready")].at(-1);
		if (!e?.naturalWidth) return;
		let t = document.createElement("canvas");
		return t.className = "still animated", ui(t, e, e.naturalWidth, e.naturalHeight), t;
	}
	_morph(e, t) {
		if (typeof e.animate != "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		let n = this.getBoundingClientRect(), r = e.querySelector(".stage");
		if (!(n.width > 0 && n.bottom > 0 && n.right > 0 && n.top < window.innerHeight && n.left < window.innerWidth)) return;
		e.getAnimations().forEach((e) => e.cancel());
		let i = this.renderRoot.querySelector(".tile"), a = i && Number.parseFloat(getComputedStyle(i).borderRadius) || 0, o = function(e, t, n, r) {
			let i = Math.max(e.width / n.width, e.height / n.height), a = n.left + n.width / 2, o = n.top + n.height / 2, s = e.width / i / 2, c = e.height / i / 2, l = e.left + e.width / 2 - a, u = e.top + e.height / 2 - o, d = [
				o - c - t.top,
				t.right - a - s,
				t.bottom - o - c,
				a - s - t.left
			];
			return {
				transformOrigin: `${a - t.left}px ${o - t.top}px`,
				transform: `translate(${l}px, ${u}px) scale(${i})`,
				clipPath: `inset(${d.map((e) => `${e}px`).join(" ")} round ${r / i}px)`
			};
		}(n, e.getBoundingClientRect(), r.getBoundingClientRect(), a), s = {
			transformOrigin: o.transformOrigin,
			transform: "none",
			clipPath: "inset(-104px round 26px)"
		}, c = t === "open", l = {
			duration: c ? na : na * .7,
			easing: ra,
			fill: c ? "none" : "forwards"
		};
		return e.animate([{ opacity: 0 }, { opacity: 1 }], {
			...l,
			direction: c ? "normal" : "reverse",
			pseudoElement: "::backdrop"
		}), e.animate(c ? [o, s] : [s, o], l);
	}
	_dropPlayer() {
		this._player?.remove(), this._player = void 0, this._still = void 0;
	}
	_closeLive() {
		this._dropPlayer(), this._open = !1;
	}
	_handleDialogClick(e) {
		e.target === e.currentTarget && this._requestClose();
	}
	get _showPtz() {
		if (this._config?.ptz === !1) return !1;
		let e = this.hass?.entities?.[this._config.entity]?.platform;
		return !e || e === "onvif";
	}
	_move(e) {
		if (!this.hass || !this._config) return;
		let { entity: t, ptz: n } = this._config, { speed: r, duration: i } = {
			...ri,
			...Y(n) ? n : {}
		};
		this.hass.callService("onvif", "ptz", {
			entity_id: t,
			move_mode: "ContinuousMove",
			...e,
			speed: r,
			continuous_duration: i
		}).catch((e) => console.warn("glass-camera: falha no PTZ", e));
	}
	_notify(e, t = !1) {
		clearTimeout(this._noticeTimer), this._notice = {
			text: e,
			error: t
		}, this._noticeTimer = setTimeout(() => this._notice = void 0, oi);
	}
	_mediaFile(e) {
		let t = (this._config.media_path ?? ii).replace(/\/+$/, "");
		return {
			folder: t,
			filename: `${t}/${ia(this._config.entity)}.${e}`
		};
	}
	async _takeSnapshot() {
		if (!this.hass || !this._config || this._busy) return;
		let { folder: e, filename: t } = this._mediaFile("jpg");
		this._busy = !0;
		try {
			await this.hass.callService("camera", "snapshot", {
				entity_id: this._config.entity,
				filename: t
			}), this._notify(`Foto salva em ${e}`);
		} catch (e) {
			this._notify(`A foto não foi salva: ${X(e)}`, !0);
		} finally {
			this._busy = !1;
		}
	}
	async _record() {
		if (!this.hass || !this._config || this._recording) return;
		let { entity: e, record: t } = this._config, n = Y(t) && t.duration || ai, { folder: r, filename: i } = this._mediaFile("mp4");
		this._recording = !0, this._notify(`Gravando ${n} segundos`);
		try {
			await this.hass.callService("camera", "record", {
				entity_id: e,
				filename: i,
				duration: n
			}), this._notify(`Vídeo salvo em ${r}`);
		} catch (e) {
			this._notify(`A gravação falhou: ${X(e)}`, !0);
		} finally {
			this._recording = !1;
		}
	}
	async _togglePrivacy() {
		let e = this._config?.privacy;
		if (this.hass && e) try {
			await d(this.hass, e);
		} catch (e) {
			this._notify(`A privacidade não mudou: ${X(e)}`, !0);
		}
	}
	_renderTools() {
		let { snapshot: e, record: t, privacy: n } = this._config, r = this._private, i = Number(this._stateObj?.attributes?.supported_features ?? 0), a = t !== !1 && (i & si) !== 0, s = n ? this.hass?.states?.[n] : void 0, c = this._recording ? "Gravando" : "Gravar vídeo", l = s ? "Modo privacidade" : `Modo privacidade: ${n} não encontrado`;
		return M`
      ${e === !1 ? P : M`<button
            type="button"
            class="snapshot-button"
            aria-label="Tirar foto"
            title="Tirar foto"
            ?disabled=${r || this._busy}
            @click=${this._takeSnapshot}
          >
            <ha-icon icon="mdi:camera"></ha-icon>
          </button>`}
      ${a ? M`<button
            type="button"
            class="record-button ${this._recording ? "recording" : ""}"
            aria-label=${c}
            title=${c}
            ?disabled=${r || this._recording}
            @click=${this._record}
          >
            <ha-icon icon="mdi:record-circle-outline"></ha-icon>
          </button>` : P}
      ${n ? M`<button
            type="button"
            class="privacy-button ${r ? "on" : ""}"
            aria-label=${l}
            aria-pressed=${String(r)}
            title=${l}
            ?disabled=${o(s)}
            @click=${this._togglePrivacy}
          >
            <ha-icon icon=${r ? "mdi:eye-off" : "mdi:eye"}></ha-icon>
          </button>` : P}
    `;
	}
	_renderStage() {
		return this._private ? M`<div class="missing private" role="img" aria-label="Modo privacidade ativado">
        <ha-icon icon="mdi:eye-off"></ha-icon>
      </div>` : this._player ? M`${this._still ?? P}${this._player}` : M`<p class="missing" role="alert">
        O vídeo ao vivo precisa da integração WebRTC Camera (AlexxIT/WebRTC), que não foi
        encontrada.
      </p>`;
	}
	_renderLive(e) {
		return M`
      <dialog
        tabindex="-1"
        aria-label="${e}: ao vivo"
        @close=${this._handleDialogClose}
        @cancel=${this._requestClose}
        @click=${this._handleDialogClick}
        @touchstart=${Z}
        @pointerdown=${Z}
        @mousedown=${Z}
      >
        <div class="header">
          <span class="name">${e}</span>
          ${this._renderTools()}
          <button
            type="button"
            class="close"
            aria-label="Fechar"
            @click=${() => this._requestClose()}
          >
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
        </div>
        <div class="body">
          <div class="stage">
            ${this._renderStage()}
            ${this._motion && !this._private ? M`<span class="badge">Movimento</span>` : P}
            <span class="notice ${this._notice?.error ? "error" : ""}" role="status"
              >${this._notice?.text ?? ""}</span
            >
          </div>
          ${this._showPtz && !this._private ? M`<div class="ptz animated" role="group" aria-label="Mover câmera">
                ${di.map(({ cls: e, label: t, data: n }) => M`
                    <button
                      type="button"
                      class=${e}
                      aria-label=${t}
                      @click=${() => this._move(n)}
                    >
                      <ha-icon icon="mdi:chevron-${e}"></ha-icon>
                    </button>
                  `)}
              </div>` : P}
        </div>
      </dialog>
    `;
	}
	render() {
		if (!this._config || !this.hass) return P;
		let e = this._stateObj;
		if (!e) return M`
        <div class="glass warning" role="alert">
          <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
          <span>Entidade não encontrada: ${this._config.entity}</span>
        </div>
      `;
		let t = o(e), n = c(e, this._config), r = !t && this._private, i = !t && !r && this._motion, a = s(this.hass, e);
		r ? a = "Privacidade ativada" : i && (a = "Movimento detectado");
		let l = t || r || i || (this._config.show_state ?? !0), u = t || r ? [] : this._frames, d = u.some((e) => e.ready), f = this._press, p = d && this._config.glow !== !1 ? this._glow : void 0;
		return p?.classList.add("glow", "animated"), M`
      ${p ?? P}
      ${i ? M`<span class="alert animated"></span>` : P}
      <button
        type="button"
        class="glass tile ${d ? "has-image" : ""} ${t ? "unavailable" : ""}"
        aria-label=${l ? `${n}: ${a}` : n}
        aria-haspopup=${this._action("tap").action === "live" ? "dialog" : P}
        @click=${f.click}
        @pointerdown=${f.pointerdown}
        @pointermove=${f.pointermove}
        @pointerup=${f.pointerup}
        @pointercancel=${f.pointercancel}
        @pointerleave=${f.pointerleave}
        @contextmenu=${f.contextmenu}
      >
        <span class="media animated">
          ${dr(u, (e) => e.url, (e) => M`<img
              class="snapshot animated ${e.ready ? "ready" : ""}"
              src=${e.url}
              alt=""
              draggable="false"
              @load=${(t) => this._frameLoaded(e.url, t.currentTarget)}
              @error=${() => this._frameFailed(e.url)}
            />`)}
        </span>
        ${d ? M`<span class="frost"></span><span class="shade"></span>` : P}
        <span class="icon">
          ${r ? M`<ha-icon icon="mdi:eye-off"></ha-icon>` : M`<ha-state-icon .hass=${this.hass} .stateObj=${e}></ha-state-icon>`}
        </span>
        <span class="text">
          <span class="name">${n}</span>
          ${l ? M`<span class="state secondary">${a}</span>` : P}
        </span>
      </button>
      ${this._open ? this._renderLive(n) : P}
    `;
	}
};
J = aa, J.properties = {
	hass: { attribute: !1 },
	_config: { state: !0 },
	_frames: { state: !0 },
	_open: { state: !0 },
	_busy: { state: !0 },
	_recording: { state: !0 },
	_notice: { state: !0 }
}, J.styles = [
	K,
	q,
	t`
      :host {
        position: relative;
        isolation: isolate;
      }

      /* Luz ambiente: as cores da imagem vazam em volta do card. */
      .glow {
        position: absolute;
        inset: 6px 0 -8px;
        z-index: -1;
        width: 100%;
        height: calc(100% + 2px);
        border-radius: var(--glass-radius, 26px);
        filter: blur(18px) saturate(190%);
        opacity: 0.7;
        pointer-events: none;
        animation: glow-in 1200ms ease;
      }

      @keyframes glow-in {
        from {
          opacity: 0;
        }
      }

      /* Movimento na câmera: um halo que pulsa em volta do card. */
      .alert {
        --_motion: var(--glass-motion-color, #ffb020);
        position: absolute;
        inset: 0;
        z-index: -1;
        border-radius: var(--glass-radius, 26px);
        box-shadow:
          0 0 0 2px var(--_motion),
          0 0 18px 3px var(--_motion);
        pointer-events: none;
        animation: alert 1400ms ease-in-out infinite alternate;
      }

      @keyframes alert {
        from {
          opacity: 0.25;
        }
      }

      /* Movimento lento de câmera sobre a imagem; o hover usa a propriedade
         scale, que soma com a animação sem interrompê-la. */
      .media {
        position: absolute;
        inset: 0;
        pointer-events: none;
        animation: drift 24s ease-in-out infinite alternate;
        transition: scale 900ms var(--_tile-ease);
      }

      @keyframes drift {
        from {
          transform: scale(1.02);
        }
        to {
          transform: scale(1.1) translate(-1.5%, 1.5%);
        }
      }

      @media (hover: hover) {
        button.tile:hover .media {
          scale: 1.05;
        }
      }

      .snapshot {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        pointer-events: none;
        opacity: 0;
        transition: opacity 600ms ease;
      }

      .snapshot.ready {
        opacity: 1;
      }

      /* Vidro fosco que nasce aos poucos na base, atrás do texto. */
      .frost {
        position: absolute;
        inset: 40% 0 0;
        pointer-events: none;
        -webkit-backdrop-filter: blur(10px) saturate(160%);
        backdrop-filter: blur(10px) saturate(160%);
        -webkit-mask-image: linear-gradient(to bottom, transparent, #000 60%);
        mask-image: linear-gradient(to bottom, transparent, #000 60%);
      }

      /* Escurece a imagem para o texto ficar legível em qualquer cena. */
      .shade {
        position: absolute;
        inset: 0;
        pointer-events: none;
        background: linear-gradient(
          to bottom,
          rgba(0, 0, 0, 0.12),
          transparent 40%,
          rgba(0, 0, 0, 0.6)
        );
      }

      .tile.has-image,
      .tile.has-image .secondary {
        color: #fff;
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
      }

      .icon {
        position: relative;
        display: flex;
        width: 40px;
        height: 40px;
        --mdc-icon-size: 40px;
      }

      /* Com imagem, o ícone vira uma pastilha de vidro. */
      .has-image .icon {
        box-sizing: border-box;
        align-items: center;
        justify-content: center;
        background: rgba(20, 22, 28, 0.32);
        -webkit-backdrop-filter: blur(12px) saturate(180%);
        backdrop-filter: blur(12px) saturate(180%);
        border: 1px solid rgba(255, 255, 255, 0.28);
        border-radius: 50%;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.3);
        --mdc-icon-size: 22px;
      }

      /* A borda de luz fica sobre a imagem, que cobriria a do bloco. */
      .has-image::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        box-shadow: var(--_tile-shadow);
        pointer-events: none;
      }

      @media (prefers-reduced-motion: reduce) {
        button.tile:hover .media {
          scale: none;
        }
      }

      dialog {
        box-sizing: border-box;
        width: min(96vw, 1200px, calc((100vh - 90px) * 16 / 9));
        max-width: none;
        max-height: none;
        margin: auto;
        padding: 0;
        overflow: hidden;
        --_live-color: #15171c;
        --_live-bg: #f7f8fa;
        --_live-border: rgba(0, 0, 0, 0.1);
        --_button-color: var(--_live-color);
        --_button-bg: rgba(0, 0, 0, 0.08);
        --_button-active-bg: rgba(0, 0, 0, 0.2);
        color: var(--_live-color);
        background: var(--_live-bg);
        border: 1px solid var(--_live-border);
        border-radius: var(--glass-radius, 26px);
        box-shadow: 0 24px 80px rgba(0, 0, 0, 0.5);
      }

      :host([dark]) dialog {
        --_live-color: #fff;
        --_live-bg: #15171c;
        --_live-border: rgba(255, 255, 255, 0.14);
        --_button-bg: rgba(255, 255, 255, 0.14);
        --_button-active-bg: rgba(255, 255, 255, 0.35);
      }

      dialog:focus {
        outline: none;
      }

      dialog::backdrop {
        background: rgba(0, 0, 0, 0.6);
        -webkit-backdrop-filter: blur(12px);
        backdrop-filter: blur(12px);
      }

      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 8px 8px 20px;
      }

      .header .name {
        flex: 1;
        min-width: 0;
      }

      .header button {
        flex: none;
      }

      dialog button:disabled {
        cursor: default;
        opacity: 0.4;
      }

      dialog .privacy-button.on {
        color: var(--_live-bg);
        background: var(--_live-color);
      }

      dialog .record-button.recording {
        color: #fff;
        background: #d93636;
        opacity: 1;
      }

      .badge,
      .notice {
        position: absolute;
        z-index: 1;
        padding: 6px 12px;
        font-size: 13px;
        font-weight: 600;
        border-radius: 999px;
        pointer-events: none;
      }

      .badge {
        top: 12px;
        left: 12px;
        color: #15171c;
        background: var(--glass-motion-color, #ffb020);
      }

      .notice {
        bottom: 52px;
        left: 50%;
        box-sizing: border-box;
        width: max-content;
        max-width: calc(100% - 24px);
        text-align: center;
        background: rgba(0, 0, 0, 0.75);
        border-radius: 16px;
        transform: translateX(-50%);
      }

      .notice:empty {
        display: none;
      }

      .notice.error {
        background: #b3261e;
      }

      .missing.private {
        opacity: 0.6;
        --mdc-icon-size: 72px;
      }

      dialog button {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 44px;
        height: 44px;
        margin: 0;
        padding: 0;
        color: var(--_button-color);
        background: var(--_button-bg);
        border: 0;
        border-radius: 50%;
        cursor: pointer;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
      }

      dialog button:active {
        background: var(--_button-active-bg);
      }

      dialog button:focus-visible {
        outline: 2px solid var(--primary-color, #03a9f4);
        outline-offset: 2px;
      }

      /* A área do vídeo é escura nos dois temas. */
      .stage {
        position: relative;
        aspect-ratio: 16 / 9;
        color: #fff;
        background: #000;
      }

      /* Escurece e clareia enquanto conecta, para não passar por ao vivo. */
      .still {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: contain;
        filter: brightness(0.55);
        animation: waiting 1400ms ease-in-out infinite alternate;
      }

      @keyframes waiting {
        from {
          filter: brightness(1);
        }
      }

      .stage > webrtc-camera {
        position: relative;
        display: block;
        width: 100%;
        height: 100%;
      }

      .missing {
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
        height: 100%;
        margin: 0;
        padding: 24px;
        text-align: center;
      }

      .body {
        position: relative;
      }

      .ptz {
        position: absolute;
        right: 16px;
        top: 50%;
        display: grid;
        grid-template: repeat(3, 44px) / repeat(3, 44px);
        grid-template-areas: '. up .' 'left . right' '. down .';
        transform: translateY(-50%);
        /* Sobre o vídeo, as cores não dependem do tema. */
        --_button-color: #fff;
        --_button-bg: rgba(0, 0, 0, 0.45);
        --_button-active-bg: rgba(255, 255, 255, 0.35);
        /* Só aparece quando a janela já está quase no tamanho final. */
        animation: ptz-in 300ms ease 260ms backwards;
      }

      @keyframes ptz-in {
        from {
          opacity: 0;
        }
      }

      .up {
        grid-area: up;
      }

      .left {
        grid-area: left;
      }

      .right {
        grid-area: right;
      }

      .down {
        grid-area: down;
      }

      /* No celular em pé, as setas ficam abaixo do vídeo para não cobri-lo. */
      @media (max-width: 700px) and (orientation: portrait) {
        .ptz {
          position: static;
          justify-content: center;
          padding: 16px;
          transform: none;
          /* Fora do vídeo, voltam às cores da janela. */
          --_button-color: inherit;
          --_button-bg: inherit;
          --_button-active-bg: inherit;
        }
      }
    `
];
// src/cards/glass-tile.ts
var Q, oa = {
	entity: "Entidade",
	name: "Nome",
	icon: "Ícone",
	svg: "SVG (URL, pode ser animado)",
	svg_active: "SVG quando ligado (URL)"
}, sa = class extends H {
	static getStubConfig(e, t = [], n = []) {
		let r = [...t, ...n];
		return { entity: r.find((e) => p.has(a(e))) ?? r[0] ?? "" };
	}
	static getConfigForm() {
		return {
			schema: [
				{
					name: "entity",
					required: !0,
					selector: { entity: {} }
				},
				{
					name: "name",
					selector: { text: {} }
				},
				{
					name: "icon",
					selector: { icon: {} },
					context: { icon_entity: "entity" }
				},
				{
					name: "svg",
					selector: { text: {} }
				},
				{
					name: "svg_active",
					selector: { text: {} }
				}
			],
			computeLabel: (e) => oa[e.name]
		};
	}
	constructor() {
		super(), this._press = f({
			onTap: () => this._handleTap(),
			onHold: () => this._handleHold()
		});
	}
	setConfig(e) {
		if (!e || typeof e != "object") throw Error("glass-tile: configuração inválida.");
		let { entity: t, svg: n, svg_active: r } = e;
		if (!t) throw Error("glass-tile: a opção \"entity\" é obrigatória.");
		if (!i(t)) throw Error(`glass-tile: "entity" deve ter o formato dominio.nome (recebido: ${String(t)}).`);
		for (let [e, t] of Object.entries({
			svg: n,
			svg_active: r
		})) if (t != null && typeof t != "string") throw Error(`glass-tile: "${e}" deve ser a URL de um arquivo SVG.`);
		this._config = { ...e };
	}
	getCardSize() {
		return 2;
	}
	getGridOptions() {
		return {
			columns: 6,
			rows: 2,
			min_columns: 3,
			min_rows: 2
		};
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._press.cancel();
	}
	shouldUpdate(e) {
		if (e.has("_config")) return !0;
		let t = e.get("hass");
		if (!t || !this._config) return !0;
		let n = this._config.entity;
		return t.states?.[n] !== this.hass?.states?.[n] || t.themes?.darkMode !== this.hass?.themes?.darkMode || t.locale !== this.hass?.locale;
	}
	willUpdate() {
		this.toggleAttribute("dark", !!this.hass?.themes?.darkMode);
	}
	get _stateObj() {
		let e = this._config?.entity;
		return e ? this.hass?.states?.[e] : void 0;
	}
	_handleTap() {
		let e = this._stateObj;
		if (!e || !this.hass || !this._config) return;
		let t = this._config.entity;
		!o(e) && p.has(a(t)) ? d(this.hass, t) : u(this, t);
	}
	_handleHold() {
		this._stateObj && this._config && u(this, this._config.entity);
	}
	render() {
		if (!this._config || !this.hass) return P;
		let e = this._stateObj;
		if (!e) return M`
        <div class="glass warning" role="alert">
          <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
          <span>Entidade não encontrada: ${this._config.entity}</span>
        </div>
      `;
		let t = o(e), n = !t && !!e && re.has(e.state), r = c(e, this._config), i = s(this.hass, e), l = !t && p.has(a(this._config.entity)), u = this._press, d = n && this._config.svg_active?.trim() || this._config.svg?.trim();
		return M`
      <button
        type="button"
        class="glass tile ${n ? "active" : ""} ${t ? "unavailable" : ""}"
        aria-label="${r}: ${i}"
        aria-pressed=${l ? String(n) : P}
        @click=${u.click}
        @pointerdown=${u.pointerdown}
        @pointermove=${u.pointermove}
        @pointerup=${u.pointerup}
        @pointercancel=${u.pointercancel}
        @pointerleave=${u.pointerleave}
        @contextmenu=${u.contextmenu}
      >
        <span class="icon">
          ${d ? M`<img src=${d} alt="" draggable="false" />` : M`<ha-state-icon
                .hass=${this.hass}
                .stateObj=${e}
                .icon=${this._config.icon}
              ></ha-state-icon>`}
        </span>
        <span class="text">
          <span class="name">${r}</span>
          <span class="state secondary">${i}</span>
        </span>
      </button>
    `;
	}
};
Q = sa, Q.properties = {
	hass: { attribute: !1 },
	_config: { state: !0 }
}, Q.styles = [
	K,
	q,
	t`
      /* Ligado: o vidro fica mais claro e opaco, como nos blocos do iOS. */
      .tile.active {
        background: color-mix(in srgb, var(--_glass-bg), #fff 38%);
      }

      :host([dark]) .tile.active {
        background: color-mix(in srgb, var(--_glass-bg), #fff 20%);
      }

      .icon {
        position: relative;
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        color: var(--primary-text-color, #212121);
        transition:
          color 400ms ease,
          transform 450ms var(--_tile-ease);
        --mdc-icon-size: 40px;
      }

      .tile.active .icon {
        color: var(
          --glass-active-color,
          var(--tile-active-color, var(--state-active-color, #ffc107))
        );
      }

      /* SVG externo: as animações do próprio arquivo rodam normalmente. */
      .icon img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: contain;
        pointer-events: none;
        -webkit-user-drag: none;
      }

      @media (hover: hover) {
        button.glass.tile:hover .icon {
          transform: scale(1.06);
        }
      }

      button.glass.tile:active .icon {
        transform: scale(0.94);
        transition-duration: 140ms;
      }

      @media (prefers-reduced-motion: reduce) {
        button.glass.tile .icon {
          transform: none;
        }

        .icon {
          transition: none;
        }
      }
    `
];
// src/cards/glass-water-tank.ts
var $, ca = {
	entity: "Entidade do volume (L)",
	name: "Nome",
	capacity: "Capacidade da caixa (L)",
	percent_entity: "Entidade do nível (%)"
}, la = "M0 5 Q25 0 50 5 T100 5 T150 5 T200 5 V10 H0 Z", ua = (e) => an`
  <svg class="wave ${e} animated" viewBox="0 0 200 10" preserveAspectRatio="none">
    <path d=${la}></path>
  </svg>
`;
function da(e) {
	return e == null || e === "";
}
function eo(e) {
	if (o(e)) return;
	let t = Number.parseFloat(e.state);
	return Number.isFinite(t) ? t : void 0;
}
var to = class extends H {
	static getStubConfig(e, t = [], n = []) {
		let r = [...t, ...n];
		return {
			entity: r.find((t) => e?.states?.[t]?.attributes?.unit_of_measurement === "L") ?? r.find((e) => e.startsWith("sensor.")) ?? r[0] ?? "",
			capacity: 1e3
		};
	}
	static getConfigForm() {
		return {
			schema: [
				{
					name: "entity",
					required: !0,
					selector: { entity: {} }
				},
				{
					name: "name",
					selector: { text: {} }
				},
				{
					name: "capacity",
					selector: { number: {
						min: 1,
						mode: "box",
						unit_of_measurement: "L"
					} }
				},
				{
					name: "percent_entity",
					selector: { entity: {} }
				}
			],
			computeLabel: (e) => ca[e.name]
		};
	}
	constructor() {
		super();
		let e = () => this._openMoreInfo();
		this._press = f({
			onTap: e,
			onHold: e
		});
	}
	setConfig(e) {
		if (!e || typeof e != "object") throw Error("glass-water-tank: configuração inválida.");
		let { entity: t, capacity: n, percent_entity: r } = e;
		if (!t) throw Error("glass-water-tank: a opção \"entity\" é obrigatória.");
		if (!i(t)) throw Error(`glass-water-tank: "entity" deve ter o formato dominio.nome (recebido: ${String(t)}).`);
		let a = !da(n), o = !da(r);
		if (!a && !o) throw Error("glass-water-tank: informe \"capacity\" (capacidade em litros) ou \"percent_entity\" (sensor de nível em %).");
		if (a && !(Number(n) > 0 && Number.isFinite(Number(n)))) throw Error("glass-water-tank: \"capacity\" deve ser um número maior que zero.");
		if (o && !i(r)) throw Error(`glass-water-tank: "percent_entity" deve ter o formato dominio.nome (recebido: ${String(r)}).`);
		this._config = {
			...e,
			capacity: a ? Number(n) : void 0,
			percent_entity: o ? r : void 0
		};
	}
	getCardSize() {
		return 2;
	}
	getGridOptions() {
		return {
			columns: 6,
			rows: 2,
			min_columns: 3,
			min_rows: 2
		};
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._press.cancel();
	}
	shouldUpdate(e) {
		if (e.has("_config")) return !0;
		let t = e.get("hass");
		if (!t || !this._config) return !0;
		let { entity: n, percent_entity: r } = this._config;
		return t.states?.[n] !== this.hass?.states?.[n] || !!r && t.states?.[r] !== this.hass?.states?.[r] || t.themes?.darkMode !== this.hass?.themes?.darkMode || t.locale !== this.hass?.locale;
	}
	willUpdate() {
		this.toggleAttribute("dark", !!this.hass?.themes?.darkMode);
	}
	_percent(e) {
		let { percent_entity: t, capacity: n } = this._config, r;
		if (t) r = eo(this.hass?.states?.[t]);
		else if (n) {
			let t = eo(e);
			r = t === void 0 ? void 0 : t / n * 100;
		}
		return r === void 0 ? void 0 : Math.min(100, Math.max(0, r));
	}
	_openMoreInfo() {
		this._config && this.hass?.states?.[this._config.entity] && u(this, this._config.entity);
	}
	render() {
		if (!this._config || !this.hass) return P;
		let e = this.hass.states?.[this._config.entity];
		if (!e) return M`
        <div class="glass warning" role="alert">
          <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
          <span>Entidade não encontrada: ${this._config.entity}</span>
        </div>
      `;
		let t = o(e), n = c(e, this._config), r = s(this.hass, e), i = this._percent(e), a = i === void 0 ? void 0 : Math.round(i), l = this._press;
		return M`
      <button
        type="button"
        class="glass tile ${t ? "unavailable" : ""}"
        aria-label="${n}: ${r}${a === void 0 ? "" : `, ${a}%`}"
        @click=${l.click}
        @pointerdown=${l.pointerdown}
        @pointermove=${l.pointermove}
        @pointerup=${l.pointerup}
        @pointercancel=${l.pointercancel}
        @pointerleave=${l.pointerleave}
        @contextmenu=${l.contextmenu}
      >
        <span
          class="water animated ${i ? "" : "empty"}"
          style="--level: ${i ?? 0}"
          aria-hidden="true"
        >
          ${ua("back")}${ua("front")}
        </span>
        <span class="percent">
          ${a === void 0 ? P : M`${a}<small>%</small>`}
        </span>
        <span class="text">
          <span class="name">${n}</span>
          <span class="state secondary">${r}</span>
        </span>
      </button>
    `;
	}
};
$ = to, $.properties = {
	hass: { attribute: !1 },
	_config: { state: !0 }
}, $.styles = [
	K,
	q,
	t`
      :host {
        --_water: var(--glass-water-color, #2f9bff);
      }

      /* A camada tem a altura do bloco e desce conforme o nível; as ondas
         ficam logo acima dela, na linha d'água. */
      .water {
        position: absolute;
        inset: 0;
        pointer-events: none;
        background: linear-gradient(
          to bottom,
          color-mix(in srgb, var(--_water) 50%, transparent),
          color-mix(in srgb, var(--_water) 72%, transparent)
        );
        transform: translateY(calc((100 - var(--level, 0)) * 1%));
        transition:
          transform 1400ms cubic-bezier(0.22, 1, 0.36, 1),
          opacity 400ms ease;
      }

      .water.empty {
        opacity: 0;
      }

      .wave {
        position: absolute;
        bottom: 100%;
        left: 0;
        display: block;
        width: 200%;
        height: 10px;
        fill: color-mix(in srgb, var(--_water) 50%, transparent);
        animation: wave 5s linear infinite;
      }

      .wave.back {
        height: 13px;
        fill: color-mix(in srgb, var(--_water) 28%, transparent);
        animation-duration: 8s;
        animation-direction: reverse;
      }

      @keyframes wave {
        to {
          transform: translateX(-50%);
        }
      }

      .percent {
        position: relative;
        display: flex;
        align-items: center;
        height: 40px;
        font-size: 30px;
        font-weight: 600;
        letter-spacing: -0.02em;
        line-height: 1;
        font-variant-numeric: tabular-nums;
      }

      .percent small {
        margin-inline-start: 2px;
        font-size: 16px;
        font-weight: 600;
        opacity: 0.7;
      }
    `
], e("glass-tile", sa, {
	name: "Glass Tile",
	description: "Botão de vidro fosco com ícone, nome e estado."
}), e("glass-water-tank", to, {
	name: "Glass Water Tank",
	description: "Caixa d'água com nível animado, nome e volume em litros."
}), e("glass-camera", aa, {
	name: "Glass Camera",
	description: "Câmera com imagem atualizada a cada 10 s e vídeo ao vivo ao tocar."
});
