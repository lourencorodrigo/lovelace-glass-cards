var m = /* @__PURE__ */ new Set([
	"light",
	"switch",
	"fan",
	"input_boolean"
]), ee = /* @__PURE__ */ new Set([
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
]), se = /^[a-z0-9_]+\.[a-z0-9_]+$/, ce = 10;
function i(e) {
	return typeof e == "string" && se.test(e);
}
function a(e) {
	return e.split(".", 1)[0];
}
function o(e) {
	return !e || e.state === "unavailable" || e.state === "unknown";
}
function s(e) {
	let t = Number(e?.attributes?.brightness);
	return e?.state !== "on" || !(t > 0) ? 0 : Math.min(100, Math.max(1, Math.round(t / 255 * 100)));
}
function c(e, t) {
	if (!t) return "";
	if (t.state === "unavailable") return "Indisponível";
	if (t.state === "unknown") return "Desconhecido";
	if (typeof e?.formatEntityState == "function") return e.formatEntityState(t);
	let n = t.attributes?.unit_of_measurement;
	return n ? `${t.state} ${n}` : t.state;
}
function l(e, t) {
	return t?.name || e?.attributes?.friendly_name || t?.entity || "";
}
function u(e, t, n = {}) {
	e.dispatchEvent(new CustomEvent(t, {
		detail: n,
		bubbles: !0,
		composed: !0
	}));
}
function d(e, t) {
	u(e, "hass-more-info", { entityId: t });
}
function f(e, t) {
	return e.callService("homeassistant", "toggle", { entity_id: t });
}
function p({ onTap: e, onHold: t }) {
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
			Math.hypot(t, r) > ce && o();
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
var h = globalThis, g = h.ShadowRoot && (h.ShadyCSS === void 0 || h.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, _ = Symbol(), v = /* @__PURE__ */ new WeakMap(), y = class {
	constructor(e, t, n) {
		if (this._$cssResult$ = !0, n !== _) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, t = this.t;
		if (g && e === void 0) {
			let n = t !== void 0 && t.length === 1;
			n && (e = v.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), n && v.set(t, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, b = (e) => new y(typeof e == "string" ? e : e + "", void 0, _), t = (e, ...t) => new y(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, _), x = (e, t) => {
	if (g) e.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let n of t) {
		let t = document.createElement("style"), r = h.litNonce;
		r !== void 0 && t.setAttribute("nonce", r), t.textContent = n.cssText, e.appendChild(t);
	}
}, S = g ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return b(t);
})(e) : e, 
// node_modules/@lit/reactive-element/reactive-element.js
{ is: te, defineProperty: ne, getOwnPropertyDescriptor: re, getOwnPropertyNames: ie, getOwnPropertySymbols: ae, getPrototypeOf: oe } = Object, n = globalThis, r = n.trustedTypes, le = r ? r.emptyScript : "", ue = n.reactiveElementPolyfillSupport, C = (e, t) => e, de = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? le : null;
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
}, et = (e, t) => !te(e, t), tt = {
	attribute: !0,
	type: String,
	converter: de,
	reflect: !1,
	useDefault: !1,
	hasChanged: et
};
Symbol.metadata ??= Symbol("metadata"), n.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var w = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = tt) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && ne(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = re(this.prototype, e) ?? {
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
		return this.elementProperties.get(e) ?? tt;
	}
	static _$Ei() {
		if (this.hasOwnProperty(C("elementProperties"))) return;
		let e = oe(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(C("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(C("properties"))) {
			let e = this.properties, t = [...ie(e), ...ae(e)];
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
			for (let e of n) t.unshift(S(e));
		} else e !== void 0 && t.push(S(e));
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
		return x(e, this.constructor.elementStyles), e;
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
			let i = (n.converter?.toAttribute === void 0 ? de : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? de : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? et)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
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
w.elementStyles = [], w.shadowRootOptions = { mode: "open" }, w[C("elementProperties")] = /* @__PURE__ */ new Map(), w[C("finalized")] = /* @__PURE__ */ new Map(), ue?.({ ReactiveElement: w }), (n.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var T = globalThis, nt = (e) => e, E = T.trustedTypes, rt = E ? E.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, D = "$lit$", O = `lit$${Math.random().toFixed(9).slice(2)}$`, k = "?" + O, it = `<${k}>`, A = document, j = () => A.createComment(""), M = (e) => e === null || typeof e != "object" && typeof e != "function", N = Array.isArray, at = (e) => N(e) || typeof e?.[Symbol.iterator] == "function", P = "[ 	\n\f\r]", F = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, ot = /-->/g, st = />/g, I = RegExp(`>|${P}(?:([^\\s"'>=/]+)(${P}*=${P}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), ct = /'/g, lt = /"/g, ut = /^(?:script|style|textarea|title)$/i, dt = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), L = dt(1), en = dt(2), R = Symbol.for("lit-noChange"), z = Symbol.for("lit-nothing"), tn = /* @__PURE__ */ new WeakMap(), B = A.createTreeWalker(A, 129);
function nn(e, t) {
	if (!N(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return rt === void 0 ? t : rt.createHTML(t);
}
var rn = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = F;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, (c = o.exec(n)) !== null);) u = o.lastIndex, o === F ? c[1] === "!--" ? o = ot : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = I) : (ut.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = I) : o = st : o === I ? c[0] === ">" ? (o = i ?? F, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? I : c[3] === "\"" ? lt : ct) : o === lt || o === ct ? o = I : o === ot || o === st ? o = F : (o = I, i = void 0);
		let d = o === I && e[t + 1].startsWith("/>") ? " " : "";
		a += o === F ? n + it : l >= 0 ? (r.push(s), n.slice(0, l) + D + n.slice(l) + O + d) : n + O + (l === -2 ? t : d);
	}
	return [nn(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, V = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = rn(t, n);
		if (this.el = e.createElement(l, r), B.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = B.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(D)) {
					let t = u[o++], n = i.getAttribute(e).split(O), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? on : r[1] === "?" ? sn : r[1] === "@" ? cn : W
					}), i.removeAttribute(e);
				} else e.startsWith(O) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (ut.test(i.tagName)) {
					let e = i.textContent.split(O), t = e.length - 1;
					if (t > 0) {
						i.textContent = E ? E.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], j()), B.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], j());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === k) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(O, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += O.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = A.createElement("template");
		return n.innerHTML = e, n;
	}
};
function H(e, t, n = e, r) {
	if (t === R) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = M(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e))._$AT(e, n, r), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = H(e, i._$AS(e, t.values), i, r)), t;
}
var an = class {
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
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? A).importNode(t, !0);
		B.currentNode = r;
		let i = B.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new U(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new ln(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = B.nextNode(), a++);
		}
		return B.currentNode = A, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, U = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = z, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
		e = H(this, e, t), M(e) ? e === z || e == null || e === "" ? (this._$AH !== z && this._$AR(), this._$AH = z) : e !== this._$AH && e !== R && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? at(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== z && M(this._$AH) ? this._$AA.nextSibling.data = e : this.T(A.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = V.createElement(nn(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new an(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = tn.get(e.strings);
		return t === void 0 && tn.set(e.strings, t = new V(e)), t;
	}
	k(t) {
		N(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(j()), this.O(j()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = nt(e).nextSibling;
			nt(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, W = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = z, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = z;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = H(this, e, t, 0), (a = !M(e) || e !== this._$AH && e !== R) && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) (s = H(this, r[n + o], t, o)) === R && (s = this._$AH[o]), a ||= !M(s) || s !== this._$AH[o], s === z ? e = z : e !== z && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === z ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, on = class extends W {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === z ? void 0 : e;
	}
}, sn = class extends W {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== z);
	}
}, cn = class extends W {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = H(this, e, t, 0) ?? z) === R) return;
		let n = this._$AH, r = e === z && n !== z || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== z && (n === z || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, ln = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		H(this, e);
	}
}, un = {
	M: D,
	P: O,
	A: k,
	C: 1,
	L: rn,
	R: an,
	D: at,
	V: H,
	I: U,
	H: W,
	N: sn,
	U: cn,
	B: on,
	F: ln
};
(0, T.litHtmlPolyfillSupport)?.(V, U), (T.litHtmlVersions ??= []).push("3.3.3");
var dn = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new U(t.insertBefore(j(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, 
// node_modules/lit-element/lit-element.js
G = globalThis, K = class extends w {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = dn(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return R;
	}
};
K._$litElement$ = !0, K.finalized = !0, G.litElementHydrateSupport?.({ LitElement: K }), (0, G.litElementPolyfillSupport)?.({ LitElement: K }), (G.litElementVersions ??= []).push("4.2.2");
// node_modules/lit-html/directive.js
var q = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, er = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), tr = class {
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
{ I: nr } = un, rr = (e) => e, ir = () => document.createComment(""), J = (e, t, n) => {
	let r = e._$AA.parentNode, i = t === void 0 ? e._$AB : t._$AA;
	if (n === void 0) n = new nr(r.insertBefore(ir(), i), r.insertBefore(ir(), i), e, e.options);
	else {
		let t = n._$AB.nextSibling, a = n._$AM, o = a !== e;
		if (o) {
			let t;
			n._$AQ?.(e), n._$AM = e, n._$AP !== void 0 && (t = e._$AU) !== a._$AU && n._$AP(t);
		}
		if (t !== i || o) {
			let e = n._$AA;
			for (; e !== t;) {
				let t = rr(e).nextSibling;
				rr(r).insertBefore(e, i), e = t;
			}
		}
	}
	return n;
}, Y = (e, t, n = e) => (e._$AI(t, n), e), ar = {}, or = (e, t = ar) => e._$AH = t, X = (e) => {
	e._$AR(), e._$AA.remove();
}, 
// node_modules/lit-html/directives/repeat.js
sr = (e, t, n) => {
	let r = /* @__PURE__ */ new Map();
	for (let i = t; i <= n; i++) r.set(e[i], i);
	return r;
}, cr = er(class extends tr {
	constructor(e) {
		if (super(e), e.type !== q.CHILD) throw Error("repeat() can only be used in text expressions");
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
		else if (s[d] === o[p]) c[p] = Y(i[d], a[p]), d++, p++;
		else if (s[f] === o[m]) c[m] = Y(i[f], a[m]), f--, m--;
		else if (s[d] === o[m]) c[m] = Y(i[d], a[m]), J(e, c[m + 1], i[d]), d++, m--;
		else if (s[f] === o[p]) c[p] = Y(i[f], a[p]), J(e, i[d], i[f]), f--, p++;
		else if (l === void 0 && (l = sr(o, p, m), u = sr(s, d, f)), l.has(s[d])) {
			if (l.has(s[f])) {
				let t = u.get(o[p]), n = t === void 0 ? null : i[t];
				if (n === null) {
					let t = J(e, i[d]);
					Y(t, a[p]), c[p] = t;
				} else c[p] = Y(n, a[p]), J(e, i[d], n), i[t] = null;
				p++;
			} else X(i[f]), f--;
		} else X(i[d]), d++;
		for (; p <= m;) {
			let t = J(e, c[m + 1]);
			Y(t, a[p]), c[p++] = t;
		}
		for (; d <= f;) {
			let e = i[d++];
			e !== null && X(e);
		}
		return this.ut = o, or(e, c), R;
	}
}), 
// src/styles.ts
Z = t`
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
`, Q = t`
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
lr, ur = 1e4, dr = 3e4, ei = "mse,hls,mjpeg", ti = {
	speed: .5,
	duration: .5
}, ni = "/media/cameras", ri = 30, ii = 5e3, ai = 2, oi = "webrtc-camera", si = {
	entity: "Câmera",
	name: "Nome",
	show_state: "Mostrar estado"
};
function ci(e, t, n, r) {
	e.width = n, e.height = r, e.getContext("2d")?.drawImage(t, 0, 0, n, r);
}
var li = [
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
], $ = (e) => !!e && typeof e == "object" && !Array.isArray(e), ui = {
	tap: { action: "live" },
	hold: { action: "more-info" }
};
function di(e, t) {
	if (t != null) {
		if (!$(t) || typeof t.action != "string" || !t.action) throw Error(`glass-camera: "${e}" deve conter "action", como "navigate".`);
		if (t.entity !== void 0 && !i(t.entity)) throw Error(`glass-camera: "${e}.entity" deve ter o formato dominio.nome.`);
		if (t.action === "toggle" && !t.entity) throw Error(`glass-camera: "${e}" com "toggle" precisa de "entity", como switch.portao.`);
		if (t.action === "navigate" && typeof t.navigation_path != "string") throw Error(`glass-camera: "${e}" com "navigate" precisa de "navigation_path".`);
	}
}
var ea = 520, ta = "cubic-bezier(0.22, 1, 0.36, 1)";
function na(e, t = /* @__PURE__ */ new Date()) {
	let n = (e) => String(e).padStart(2, "0"), r = `${t.getFullYear()}${n(t.getMonth() + 1)}${n(t.getDate())}`, i = `${n(t.getHours())}${n(t.getMinutes())}${n(t.getSeconds())}`;
	return `${e.split(".")[1]}_${r}_${i}`;
}
var ra = (e) => $(e) && typeof e.message == "string" && e.message || "erro desconhecido", ia = (e) => e.stopPropagation(), aa = class extends K {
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
			computeLabel: (e) => si[e.name]
		};
	}
	constructor() {
		super(), this._closing = !1, this._hadMotion = !1, this._inView = !0, this._lastRefresh = 0, this._refreshIfStale = () => {
			Date.now() - this._lastRefresh >= 1e4 && this._refresh();
		}, this._checkHash = () => {
			let e = this._config?.hash;
			if (!e || !this.hass || this._open || window.location.hash !== `#${e}`) return;
			let { pathname: t, search: n } = window.location;
			window.history.replaceState(window.history.state, "", t + n), this._openLive();
		}, this._requestClose = (e) => {
			let t = this.renderRoot.querySelector("dialog");
			if (!t?.open || (e?.preventDefault(), this._closing)) return;
			this._closing = !0;
			let n = this._fullscreen ? void 0 : this._morph(t, "close");
			n ? n.onfinish = () => t.close() : t.close();
		}, this._handleFullscreenChange = (e) => {
			this._fullscreen = this._fullscreenElement === e.currentTarget;
		}, this._handleDialogClose = () => {
			this._closeLive(), this._refreshIfStale();
		}, this._frames = [], this._open = !1, this._busy = !1, this._recording = !1, this._fullscreen = !1, this._press = p({
			onTap: () => this._runAction("tap"),
			onHold: () => this._runAction("hold")
		});
	}
	setConfig(e) {
		if (!$(e)) throw Error("glass-camera: configuração inválida.");
		let { entity: t, live: n, ptz: r } = e;
		if (!t) throw Error("glass-camera: a opção \"entity\" é obrigatória.");
		if (!i(t) || a(t) !== "camera") throw Error(`glass-camera: "entity" deve ter o formato camera.nome (recebido: ${String(t)}).`);
		if (n != null) {
			if (!$(n)) throw Error("glass-camera: \"live\" deve conter as opções \"mode\" e \"muted\".");
			if (n.mode !== void 0 && (typeof n.mode != "string" || !n.mode.trim())) throw Error("glass-camera: \"live.mode\" deve ser um texto, como \"webrtc,mse\".");
		}
		if (r != null && typeof r != "boolean") {
			if (!$(r)) throw Error("glass-camera: \"ptz\" deve ser false ou conter \"speed\" e \"duration\".");
			for (let e of ["speed", "duration"]) {
				let t = r[e];
				if (t !== void 0 && (typeof t != "number" || !(t > 0 && t <= 1))) throw Error(`glass-camera: "ptz.${e}" deve ser um número maior que 0 e até 1.`);
			}
		}
		let { motion: o, privacy: s, record: c, media_path: l } = e;
		if (o != null && o !== !1 && !(Array.isArray(o) ? o : [o]).every(i)) throw Error("glass-camera: \"motion\" deve ser false, um sensor ou uma lista de sensores.");
		if (s != null && (!i(s) || !m.has(a(s)))) throw Error("glass-camera: \"privacy\" deve ser um interruptor, como switch.nome.");
		if ($(c) && c.duration !== void 0) {
			let { duration: e } = c;
			if (typeof e != "number" || !(e >= 1 && e <= 3600)) throw Error("glass-camera: \"record.duration\" deve ser de 1 a 3600 segundos.");
		}
		if (l != null && (typeof l != "string" || !/^\/[\w\-./ ]+$/.test(l))) throw Error("glass-camera: \"media_path\" deve ser uma pasta, como /media/cameras.");
		let { hash: u } = e;
		if (u != null && (typeof u != "string" || !u || u.startsWith("#"))) throw Error("glass-camera: \"hash\" deve ser um texto sem \"#\", como camera-porteira.");
		di("tap_action", e.tap_action), di("hold_action", e.hold_action), this._config && this._config.entity !== t && (this._frames = [], this._lastRefresh = 0), this._closeLive(), this._config = { ...e };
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
		super.connectedCallback(), this._timer = setInterval(() => this._refresh(), ur), document.addEventListener("visibilitychange", this._refreshIfStale), window.addEventListener("location-changed", this._checkHash), window.addEventListener("hashchange", this._checkHash), typeof IntersectionObserver < "u" && (this._observer = new IntersectionObserver((e) => {
			this._inView = e[e.length - 1].isIntersecting, this._refreshIfStale();
		}), this._observer.observe(this)), this._refreshIfStale();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), clearInterval(this._timer), clearTimeout(this._noticeTimer), this._notice = void 0, document.removeEventListener("visibilitychange", this._refreshIfStale), window.removeEventListener("location-changed", this._checkHash), window.removeEventListener("hashchange", this._checkHash), this._observer?.disconnect(), this._observer = void 0, this._inView = !0, this._press.cancel(), this._closeLive();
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
		e && !e.open && !this._closing && (e.showModal(), e.focus(), this._morph(e, "open")), this._checkHash();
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
		if (this._frames.some((t) => !t.ready && e - t.startedAt < dr)) return;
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
		this._private || (this._glow ??= document.createElement("canvas"), ci(this._glow, t, 32, 18), this._frames = this._frames.map((t) => t.url === e ? {
			...t,
			ready: !0
		} : t));
	}
	_frameFailed(e) {
		this._frames = this._frames.filter((t) => t.url !== e);
	}
	_action(e) {
		return this._config?.[`${e}_action`] ?? ui[e];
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
		t.action === "more-info" ? d(this, n) : u(this, "hass-action", {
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
		this._stateObj && this._config && d(this, this._config.entity);
	}
	_createPlayer() {
		if (!customElements.get(oi)) return;
		let { entity: e, live: t } = this._config, n = document.createElement(oi);
		return n.setConfig({
			entity: e,
			mode: t?.mode ?? ei,
			muted: t?.muted ?? !0,
			ui: !0,
			intersection: 0,
			style: "ha-card { display: block; border: 0; border-radius: 0; box-shadow: none; background: none; } .player { background: none; } .controls > .fullscreen, .controls > .screenshot, .controls > .pictureinpicture { display: none !important; }"
		}), n.hass = this.hass, n;
	}
	_createStill() {
		let e = [...this.renderRoot.querySelectorAll(".snapshot.ready")].at(-1);
		if (!e?.naturalWidth) return;
		let t = document.createElement("canvas");
		return t.className = "still animated", ci(t, e, e.naturalWidth, e.naturalHeight), t;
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
			duration: c ? ea : ea * .7,
			easing: ta,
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
		this._dropPlayer(), this._open = !1, this._fullscreen = !1;
	}
	get _fullscreenElement() {
		return this.renderRoot.fullscreenElement ?? null;
	}
	_toggleFullscreen() {
		let e = this.renderRoot.querySelector(".window");
		if (!e) return;
		let t = (e) => console.warn("glass-camera: falha na tela cheia", e);
		if (this._fullscreenElement === e) document.exitFullscreen().catch(t);
		else if (typeof e.requestFullscreen == "function") e.requestFullscreen().catch(t);
		else {
			let e = this._player?.shadowRoot?.querySelector("video");
			try {
				e?.webkitEnterFullscreen?.();
			} catch (e) {
				t(e);
			}
		}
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
			...ti,
			...$(n) ? n : {}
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
		}, this._noticeTimer = setTimeout(() => this._notice = void 0, ii);
	}
	_mediaFile(e) {
		let t = (this._config.media_path ?? ni).replace(/\/+$/, "");
		return {
			folder: t,
			filename: `${t}/${na(this._config.entity)}.${e}`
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
			this._notify(`A foto não foi salva: ${ra(e)}`, !0);
		} finally {
			this._busy = !1;
		}
	}
	async _record() {
		if (!this.hass || !this._config || this._recording) return;
		let { entity: e, record: t } = this._config, n = $(t) && t.duration || ri, { folder: r, filename: i } = this._mediaFile("mp4");
		this._recording = !0, this._notify(`Gravando ${n} segundos`);
		try {
			await this.hass.callService("camera", "record", {
				entity_id: e,
				filename: i,
				duration: n
			}), this._notify(`Vídeo salvo em ${r}`);
		} catch (e) {
			this._notify(`A gravação falhou: ${ra(e)}`, !0);
		} finally {
			this._recording = !1;
		}
	}
	async _togglePrivacy() {
		let e = this._config?.privacy;
		if (this.hass && e) try {
			await f(this.hass, e);
		} catch (e) {
			this._notify(`A privacidade não mudou: ${ra(e)}`, !0);
		}
	}
	_renderTools() {
		let { snapshot: e, record: t, privacy: n } = this._config, r = this._private, i = Number(this._stateObj?.attributes?.supported_features ?? 0), a = t !== !1 && (i & ai) !== 0, s = n ? this.hass?.states?.[n] : void 0, c = this._recording ? "Gravando" : "Gravar vídeo", l = s ? "Modo privacidade" : `Modo privacidade: ${n} não encontrado`;
		return L`
      ${e === !1 ? z : L`<button
            type="button"
            class="snapshot-button"
            aria-label="Tirar foto"
            title="Tirar foto"
            ?disabled=${r || this._busy}
            @click=${this._takeSnapshot}
          >
            <ha-icon icon="mdi:camera"></ha-icon>
          </button>`}
      ${a ? L`<button
            type="button"
            class="record-button ${this._recording ? "recording" : ""}"
            aria-label=${c}
            title=${c}
            ?disabled=${r || this._recording}
            @click=${this._record}
          >
            <ha-icon icon="mdi:record-circle-outline"></ha-icon>
          </button>` : z}
      ${n ? L`<button
            type="button"
            class="privacy-button ${r ? "on" : ""}"
            aria-label=${l}
            aria-pressed=${String(r)}
            title=${l}
            ?disabled=${o(s)}
            @click=${this._togglePrivacy}
          >
            <ha-icon icon=${r ? "mdi:eye-off" : "mdi:eye"}></ha-icon>
          </button>` : z}
    `;
	}
	_renderStage() {
		return this._private ? L`<div class="missing private" role="img" aria-label="Modo privacidade ativado">
        <ha-icon icon="mdi:eye-off"></ha-icon>
      </div>` : this._player ? L`${this._still ?? z}${this._player}` : L`<p class="missing" role="alert">
        O vídeo ao vivo precisa da integração WebRTC Camera (AlexxIT/WebRTC), que não foi
        encontrada.
      </p>`;
	}
	_renderLive(e) {
		let t = this._fullscreen ? "Sair da tela cheia" : "Tela cheia";
		return L`
      <dialog
        tabindex="-1"
        aria-label="${e}: ao vivo"
        @close=${this._handleDialogClose}
        @cancel=${this._requestClose}
        @click=${this._handleDialogClick}
        @touchstart=${ia}
        @pointerdown=${ia}
        @mousedown=${ia}
      >
        <div class="window" @fullscreenchange=${this._handleFullscreenChange}>
        <div class="header">
          <span class="name">${e}</span>
          ${this._renderTools()}
          <button
            type="button"
            class="fullscreen-button"
            aria-label=${t}
            title=${t}
            @click=${this._toggleFullscreen}
          >
            <ha-icon icon=${this._fullscreen ? "mdi:fullscreen-exit" : "mdi:fullscreen"}></ha-icon>
          </button>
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
            ${this._motion && !this._private ? L`<span class="badge">Movimento</span>` : z}
            <span class="notice ${this._notice?.error ? "error" : ""}" role="status"
              >${this._notice?.text ?? ""}</span
            >
          </div>
          ${this._showPtz && !this._private ? L`<div class="ptz animated" role="group" aria-label="Mover câmera">
                ${li.map(({ cls: e, label: t, data: n }) => L`
                    <button
                      type="button"
                      class=${e}
                      aria-label=${t}
                      @click=${() => this._move(n)}
                    >
                      <ha-icon icon="mdi:chevron-${e}"></ha-icon>
                    </button>
                  `)}
              </div>` : z}
        </div>
        </div>
      </dialog>
    `;
	}
	render() {
		if (!this._config || !this.hass) return z;
		let e = this._stateObj;
		if (!e) return L`
        <div class="glass warning" role="alert">
          <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
          <span>Entidade não encontrada: ${this._config.entity}</span>
        </div>
      `;
		let t = o(e), n = l(e, this._config), r = !t && this._private, i = !t && !r && this._motion, a = c(this.hass, e);
		r ? a = "Privacidade ativada" : i && (a = "Movimento detectado");
		let s = t || r || i || (this._config.show_state ?? !0), u = t || r ? [] : this._frames, d = u.some((e) => e.ready), f = this._press, p = d && this._config.glow !== !1 ? this._glow : void 0;
		return p?.classList.add("glow", "animated"), L`
      ${p ?? z}
      ${i ? L`<span class="alert animated"></span>` : z}
      <button
        type="button"
        class="glass tile ${d ? "has-image" : ""} ${t ? "unavailable" : ""}"
        aria-label=${s ? `${n}: ${a}` : n}
        aria-haspopup=${this._action("tap").action === "live" ? "dialog" : z}
        @click=${f.click}
        @pointerdown=${f.pointerdown}
        @pointermove=${f.pointermove}
        @pointerup=${f.pointerup}
        @pointercancel=${f.pointercancel}
        @pointerleave=${f.pointerleave}
        @contextmenu=${f.contextmenu}
      >
        <span class="media animated">
          ${cr(u, (e) => e.url, (e) => L`<img
              class="snapshot animated ${e.ready ? "ready" : ""}"
              src=${e.url}
              alt=""
              draggable="false"
              @load=${(t) => this._frameLoaded(e.url, t.currentTarget)}
              @error=${() => this._frameFailed(e.url)}
            />`)}
        </span>
        ${d ? L`<span class="frost"></span><span class="shade"></span>` : z}
        <span class="icon">
          ${r ? L`<ha-icon icon="mdi:eye-off"></ha-icon>` : L`<ha-state-icon .hass=${this.hass} .stateObj=${e}></ha-state-icon>`}
        </span>
        <span class="text">
          <span class="name">${n}</span>
          ${s ? L`<span class="state secondary">${a}</span>` : z}
        </span>
      </button>
      ${this._open ? this._renderLive(n) : z}
    `;
	}
};
lr = aa, lr.properties = {
	hass: { attribute: !1 },
	_config: { state: !0 },
	_frames: { state: !0 },
	_open: { state: !0 },
	_busy: { state: !0 },
	_recording: { state: !0 },
	_notice: { state: !0 },
	_fullscreen: { state: !0 }
}, lr.styles = [
	Z,
	Q,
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

      /* Um <dialog> não pode ir para tela cheia: quem vai é o conteúdo. */
      .window:fullscreen {
        display: flex;
        flex-direction: column;
        color: var(--_live-color);
        background: var(--_live-bg);
      }

      .window:fullscreen .body {
        flex: 1;
        min-height: 0;
      }

      .window:fullscreen .stage {
        height: 100%;
        aspect-ratio: auto;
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
// node_modules/lit-html/directives/live.js
var oa = er(class extends tr {
	constructor(e) {
		if (super(e), e.type !== q.PROPERTY && e.type !== q.ATTRIBUTE && e.type !== q.BOOLEAN_ATTRIBUTE) throw Error("The `live` directive is not allowed on child or event bindings");
		if (e.strings !== void 0) throw Error("`live` bindings can only contain a single expression");
	}
	render(e) {
		return e;
	}
	update(e, [t]) {
		if (t === R || t === z) return t;
		let n = e.element, r = e.name;
		if (e.type === q.PROPERTY) {
			if (t === n[r]) return R;
		} else if (e.type === q.BOOLEAN_ATTRIBUTE) {
			if (!!t === n.hasAttribute(r)) return R;
		} else if (e.type === q.ATTRIBUTE && n.getAttribute(r) === t + "") return R;
		return or(e), t;
	}
}), 
// src/components/glass-slider.ts
sa, ca = 22, la = 10, ua = class extends K {
	constructor() {
		super(), this.value = 0, this.label = "", this.disabled = !1, this.variant = "capsule", this._dragging = !1;
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.cancel();
	}
	willUpdate(e) {
		e.has("disabled") && this.disabled && this.cancel();
	}
	get _current() {
		return da(this._draft ?? this.value);
	}
	_emit(e, t) {
		this.dispatchEvent(new CustomEvent(e, { detail: { value: t } }));
	}
	_move(e) {
		let t = da(e);
		t !== this._draft && (this._draft = t, this._emit("slider-moved", t));
	}
	adjust(e) {
		this.disabled || (this._dragging = !0, this._move(e));
	}
	commit() {
		let e = this._draft;
		this._pointerId = void 0, this._dragging = !1, e !== void 0 && (this.value = e, this._draft = void 0, this._emit("slider-changed", e));
	}
	cancel() {
		this._pointerId = void 0, this._dragging = !1, this._draft !== void 0 && (this._draft = void 0, this._emit("slider-moved"));
	}
	_valueAt(e) {
		let t = e.currentTarget.getBoundingClientRect(), n = t.width - 44;
		return n <= 0 ? this._current : (e.clientX - t.left - ca) / n * 100;
	}
	_onPointerDown(e) {
		this.disabled || e.button || this._pointerId !== void 0 || (this._pointerId = e.pointerId, e.currentTarget.setPointerCapture?.(e.pointerId), this._dragging = !0, this._move(this._valueAt(e)));
	}
	_onPointerMove(e) {
		this._pointerId !== void 0 && e.pointerId === this._pointerId && this._move(this._valueAt(e));
	}
	_onPointerUp(e) {
		this._pointerId !== void 0 && e.pointerId === this._pointerId && this.commit();
	}
	_onPointerCancel(e) {
		e.pointerId === this._pointerId && this.cancel();
	}
	_onKeyDown(e) {
		if (this.disabled || this._dragging || e.ctrlKey || e.altKey || e.metaKey) return;
		let t = this._current, n = {
			ArrowRight: t + 1,
			ArrowUp: t + 1,
			ArrowLeft: t - 1,
			ArrowDown: t - 1,
			PageUp: t + la,
			PageDown: t - la,
			Home: 0,
			End: 100
		}[e.key];
		n !== void 0 && (e.preventDefault(), this._move(n));
	}
	_onKeyEnd() {
		this._dragging || this.commit();
	}
	render() {
		let e = this._current;
		return L`
      <div
        id="slider"
        class="slider ${e > 0 ? "lit" : ""} ${e >= 8 ? "roomy" : ""} ${this._dragging ? "dragging" : ""}"
        style="--_level: ${e / 100}"
        role="slider"
        tabindex=${this.disabled ? -1 : 0}
        aria-label=${this.label || z}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${e}
        aria-valuetext="${e}%"
        aria-disabled=${String(this.disabled)}
        @pointerdown=${this._onPointerDown}
        @pointermove=${this._onPointerMove}
        @pointerup=${this._onPointerUp}
        @pointercancel=${this._onPointerCancel}
        @keydown=${this._onKeyDown}
        @keyup=${this._onKeyEnd}
        @blur=${this._onKeyEnd}
        @contextmenu=${(e) => e.preventDefault()}
      >
        <span class="fill">
          ${this.variant === "capsule" ? L`<svg
                  class="sun"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" fill="currentColor"></circle>
                  <path
                    d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"
                  ></path>
                </svg>
                <span class="grip"></span>` : z}
        </span>
      </div>
    `;
	}
};
function da(e) {
	return Math.min(100, Math.max(0, Math.round(e) || 0));
}
sa = ua, sa.properties = {
	value: { type: Number },
	label: { type: String },
	disabled: {
		type: Boolean,
		reflect: !0
	},
	variant: {
		type: String,
		reflect: !0
	},
	_draft: { state: !0 },
	_dragging: { state: !0 }
}, sa.styles = t`
    :host {
      display: block;
      width: 100%;
      --_slider-color: var(--glass-slider-color, #ffb52e);
      --_slider-ease: cubic-bezier(0.22, 1, 0.36, 1);
    }

    .slider {
      position: relative;
      box-sizing: border-box;
      overflow: hidden;
      direction: ltr;
      color: var(--primary-text-color, #212121);
      -webkit-tap-highlight-color: transparent;
    }

    .slider:focus {
      outline: none;
    }

    .slider:focus-visible {
      outline: 2px solid var(--primary-color, #03a9f4);
      outline-offset: 2px;
    }

    .fill {
      position: absolute;
      inset: 0 auto 0 0;
      pointer-events: none;
      transition:
        width 520ms var(--_slider-ease),
        opacity 400ms ease;
    }

    /* Durante o ajuste, a luz segue o dedo sem atraso. */
    .dragging .fill {
      transition: opacity 200ms ease;
    }

    /* Card: a luz preenche o bloco inteiro, atrás do conteúdo. */
    :host([variant='card']) {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
    }

    :host([variant='card']) .slider {
      height: 100%;
      border-radius: inherit;
    }

    :host([variant='card']) .slider:focus-visible {
      outline-offset: -3px;
    }

    :host([variant='card']) .fill {
      width: calc(100% * var(--_level));
      background: linear-gradient(
        90deg,
        color-mix(in srgb, var(--_slider-color) 10%, transparent),
        color-mix(in srgb, var(--_slider-color) var(--glass-slider-fill, 40%), transparent)
      );
      opacity: 0;
    }

    :host([variant='card']) .lit .fill {
      opacity: 1;
    }

    /* Clarão que vaza da borda para a parte ainda apagada. */
    :host([variant='card']) .fill::before {
      content: '';
      position: absolute;
      inset: 0 auto 0 100%;
      width: 56px;
      background: linear-gradient(
        90deg,
        color-mix(in srgb, var(--_slider-color) 26%, transparent),
        transparent
      );
    }

    /* Fio de luz: some nas pontas, para não cortar os textos. */
    :host([variant='card']) .fill::after {
      content: '';
      position: absolute;
      inset: 0 -1px 0 auto;
      width: 2px;
      background: color-mix(in srgb, var(--_slider-color), #fff 70%);
      box-shadow: 0 0 10px 1px var(--_slider-color);
      -webkit-mask-image: linear-gradient(transparent 4%, #000 46%, transparent 78%);
      mask-image: linear-gradient(transparent 4%, #000 46%, transparent 78%);
      -webkit-mask-clip: no-clip;
      mask-clip: no-clip;
      opacity: 0.8;
      transition: opacity 200ms ease;
    }

    :host([variant='card']) .dragging .fill::after {
      opacity: 1;
    }

    /* Cápsula: um sulco no vidro, com a luz macia dentro. */
    :host([variant='capsule']) .slider {
      height: 44px;
      border-radius: 22px;
      background: color-mix(in srgb, currentColor 11%, transparent);
      box-shadow:
        inset 0 1px 3px rgba(0, 0, 0, 0.2),
        0 1px 0 rgba(255, 255, 255, 0.12);
      cursor: pointer;
      /* A rolagem vertical da página continua funcionando sobre o slider. */
      touch-action: pan-y;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
    }

    :host([variant='capsule'][disabled]) .slider {
      cursor: default;
      touch-action: auto;
    }

    :host([variant='capsule']) .fill {
      width: calc(44px + (100% - 44px) * var(--_level));
      border-radius: 22px;
      background: color-mix(in srgb, currentColor 14%, transparent);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2);
    }

    :host([variant='capsule']) .lit .fill {
      background: linear-gradient(
        90deg,
        color-mix(in srgb, var(--_slider-color) 74%, transparent),
        var(--_slider-color) 60%,
        color-mix(in srgb, var(--_slider-color), #fff 55%)
      );
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.55),
        0 0 22px color-mix(in srgb, var(--_slider-color) 40%, transparent);
    }

    .sun {
      position: absolute;
      top: 12px;
      left: 12px;
      width: 20px;
      height: 20px;
      opacity: 0.75;
    }

    .lit .sun {
      color: color-mix(in srgb, var(--_slider-color), #000 74%);
      opacity: 1;
    }

    .grip {
      position: absolute;
      top: 13px;
      right: 9px;
      width: 4px;
      height: 18px;
      border-radius: 2px;
      background: #fff;
      box-shadow: 0 0 3px rgba(0, 0, 0, 0.25);
      opacity: 0;
      transition:
        opacity 200ms ease,
        transform 240ms var(--_slider-ease);
    }

    /* Perto de 0% a alça ficaria em cima do ícone. */
    .lit.roomy .grip {
      opacity: 1;
    }

    .dragging .grip {
      transform: scaleY(1.3);
    }

    @media (prefers-reduced-motion: reduce) {
      .slider .fill,
      .slider .fill::after,
      .slider .grip {
        transition: none;
      }
    }
  `, customElements.get("glass-slider") || customElements.define("glass-slider", ua);
// src/cards/glass-tile.ts
var eo, to = {
	entity: "Entidade",
	name: "Nome",
	icon: "Ícone",
	svg: "SVG (URL, pode ser animado)",
	svg_active: "SVG quando ligado (URL)",
	slider: "Slider de luminosidade",
	slider_style: "Estilo do slider"
}, no = ["card", "capsule"], ro = "slider", io = 8, ao = 3e3, oo = class extends K {
	static getStubConfig(e, t = [], n = []) {
		let r = [...t, ...n];
		return { entity: r.find((e) => m.has(a(e))) ?? r[0] ?? "" };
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
				},
				{
					name: "slider",
					selector: { boolean: {} }
				},
				{
					name: "slider_style",
					selector: { select: {
						mode: "dropdown",
						options: [{
							value: "card",
							label: "Card de luz"
						}, {
							value: "capsule",
							label: "Cápsula"
						}]
					} }
				}
			],
			computeLabel: (e) => to[e.name]
		};
	}
	constructor() {
		super(), this._justDragged = !1, this._press = p({
			onTap: () => this._handleTap(),
			onHold: () => this._handleHold()
		});
	}
	setConfig(e) {
		if (!e || typeof e != "object") throw Error("glass-tile: configuração inválida.");
		let { entity: t, svg: n, svg_active: r, slider: a, slider_style: o } = e;
		if (!t) throw Error("glass-tile: a opção \"entity\" é obrigatória.");
		if (!i(t)) throw Error(`glass-tile: "entity" deve ter o formato dominio.nome (recebido: ${String(t)}).`);
		for (let [e, t] of Object.entries({
			svg: n,
			svg_active: r
		})) if (t != null && typeof t != "string") throw Error(`glass-tile: "${e}" deve ser a URL de um arquivo SVG.`);
		if (a != null && typeof a != "boolean") throw Error("glass-tile: \"slider\" deve ser true ou false.");
		if (o != null && !no.includes(o)) throw Error("glass-tile: \"slider_style\" deve ser \"card\" ou \"capsule\".");
		this._clearPending(), this._config = { ...e };
	}
	get _sliderStyle() {
		return this._config?.slider_style ?? "card";
	}
	get _rows() {
		return this._config?.slider && this._sliderStyle === "capsule" ? 3 : 2;
	}
	getCardSize() {
		return this._rows;
	}
	getGridOptions() {
		let e = this._rows;
		return {
			columns: 6,
			rows: e,
			min_columns: 3,
			min_rows: e
		};
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._press.cancel(), this._drag = void 0, this._clearPending();
	}
	shouldUpdate(e) {
		if (e.has("_config") || e.has("_pending")) return !0;
		let t = e.get("hass");
		if (!t || !this._config) return !0;
		let n = this._config.entity;
		return t.states?.[n] !== this.hass?.states?.[n] || t.themes?.darkMode !== this.hass?.themes?.darkMode || t.locale !== this.hass?.locale;
	}
	willUpdate(e) {
		let t = e.get("hass"), n = this._config?.entity;
		t && n && t.states?.[n] !== this.hass?.states?.[n] && this._clearPending(), this.toggleAttribute("dark", !!this.hass?.themes?.darkMode);
	}
	get _stateObj() {
		let e = this._config?.entity;
		return e ? this.hass?.states?.[e] : void 0;
	}
	_handleTap() {
		let e = this._stateObj;
		if (!e || !this.hass || !this._config) return;
		let t = this._config.entity;
		!o(e) && m.has(a(t)) ? f(this.hass, t) : d(this, t);
	}
	_handleHold() {
		this._drag = void 0, this._stateObj && this._config && d(this, this._config.entity);
	}
	get _slider() {
		return this.renderRoot.querySelector("glass-slider");
	}
	_dragStart(e) {
		if (this._press.pointerdown(e), this._justDragged = !1, e.button || this._drag || o(this._stateObj)) return;
		let { width: t } = this.getBoundingClientRect();
		t > 0 && (this._drag = {
			id: e.pointerId,
			x: e.clientX,
			y: e.clientY,
			width: t
		});
	}
	_dragMove(e) {
		let t = this._drag;
		if (!t || t.id !== e.pointerId) {
			this._press.pointermove(e);
			return;
		}
		let n = e.clientX - t.x;
		if (t.from === void 0) {
			this._press.pointermove(e);
			let r = Math.abs(e.clientY - t.y);
			if (Math.max(Math.abs(n), r) < io) return;
			if (r > Math.abs(n)) {
				this._drag = void 0;
				return;
			}
			this._press.cancel(), e.currentTarget.setPointerCapture?.(e.pointerId), t.from = this._pending ?? s(this._stateObj), t.x = e.clientX;
		} else this._slider?.adjust(t.from + n / t.width * 100);
	}
	_dragEnd(e) {
		this._press.pointerup();
		let t = this._drag;
		t && t.id === e.pointerId && (this._drag = void 0, t.from !== void 0 && (this._slider?.commit(), this._justDragged = !0, setTimeout(() => this._justDragged = !1)));
	}
	_dragCancel(e) {
		this._press.pointercancel(), this._drag?.id === e.pointerId && (this._drag = void 0, this._slider?.cancel());
	}
	_dragClick(e) {
		this._justDragged ? this._justDragged = !1 : this._press.click(e);
	}
	_clearPending() {
		clearTimeout(this._pendingTimer), this._pendingTimer = void 0, this._pending = void 0;
	}
	_handleSliderMoved(e) {
		clearTimeout(this._pendingTimer), this._pending = e.detail.value;
	}
	_handleSliderChanged(e) {
		let { value: t } = e.detail;
		if (t === void 0 || !this.hass || !this._config) return;
		clearTimeout(this._pendingTimer), this._pending = t;
		let n = setTimeout(() => this._clearPending(), ao);
		this._pendingTimer = n, function(e, t, n) {
			return n > 0 ? e.callService("light", "turn_on", {
				entity_id: t,
				brightness_pct: n
			}) : e.callService("light", "turn_off", { entity_id: t });
		}(this.hass, this._config.entity, t).catch(() => {
			this._pendingTimer === n && this._clearPending();
		});
	}
	render() {
		if (!this._config || !this.hass) return z;
		let e = this._stateObj;
		if (!e) return L`
        <div class="glass warning" role="alert">
          <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
          <span>Entidade não encontrada: ${this._config.entity}</span>
        </div>
      `;
		let t = o(e), n = !t && !!e && ee.has(e.state), r = l(e, this._config), i = !!this._config.slider && function(e) {
			if (!e || a(e.entity_id) !== "light") return !1;
			let t = e.attributes?.supported_color_modes;
			return Array.isArray(t) && t.some((e) => e !== "onoff" && e !== "unknown");
		}(e), u = s(e), d = c(this.hass, e), f = i && this._sliderStyle === "card", p = this._pending ?? u, h = f && p > 0 ? `${d}, ${p}%` : void 0;
		i && !f && !t && (this._pending === void 0 ? u > 0 && (d = `${d} · ${u}%`) : d = `${this._pending}%`);
		let g = !t && m.has(a(this._config.entity)), _ = this._press, v = n && this._config.svg_active?.trim() || this._config.svg?.trim(), y = `glass tile ${n ? "active" : ""} ${t ? "unavailable" : ""}`, b = L`
      <button
        type="button"
        id=${f && !t ? ro : z}
        class=${i ? `main ${f ? "draggable" : ""}` : y}
        aria-label="${r}: ${h ?? d}"
        aria-pressed=${g ? String(n) : z}
        @click=${f ? this._dragClick : _.click}
        @pointerdown=${f ? this._dragStart : _.pointerdown}
        @pointermove=${f ? this._dragMove : _.pointermove}
        @pointerup=${f ? this._dragEnd : _.pointerup}
        @pointercancel=${f ? this._dragCancel : _.pointercancel}
        @pointerleave=${_.pointerleave}
        @contextmenu=${_.contextmenu}
      >
        <span class="icon">
          ${v ? L`<img src=${v} alt="" draggable="false" />` : L`<ha-state-icon
                .hass=${this.hass}
                .stateObj=${e}
                .icon=${this._config.icon}
              ></ha-state-icon>`}
        </span>
        ${f && !t ? L`<span class="percent ${p > 0 ? "" : "off"}">${p}<small>%</small></span>` : z}
        <span class="text">
          <span class="name">${r}</span>
          <span class="state secondary">${d}</span>
        </span>
      </button>
    `;
		if (!i) return b;
		let x = function(e) {
			let t = e?.attributes?.rgb_color;
			if (Array.isArray(t) && t.length === 3 && t.every(Number.isFinite)) return `rgb(${t.join(", ")})`;
		}(e), S = L`
      <glass-slider
        style=${x ? `--_light-color: ${x}` : z}
        .variant=${this._sliderStyle}
        .value=${oa(p)}
        .label=${`Luminosidade: ${r}`}
        .disabled=${t}
        @slider-moved=${this._handleSliderMoved}
        @slider-changed=${this._handleSliderChanged}
      ></glass-slider>
    `;
		return L`
      <div class=${y}>
        ${f ? S : z} ${b} ${f ? z : S}
      </div>
    `;
	}
};
eo = oo, eo.properties = {
	hass: { attribute: !1 },
	_config: { state: !0 },
	_pending: { state: !0 }
}, eo.styles = [
	Z,
	Q,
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

      /* Com slider, o bloco é uma <div>: o botão cobre todo o card pelo
         ::after e o slider fica por cima dele. */
      .main {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        justify-content: space-between;
        gap: 14px;
        width: 100%;
        min-width: 0;
        margin: 0;
        padding: 0;
        font: inherit;
        text-align: start;
        color: inherit;
        background: none;
        border: 0;
        outline: none;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        touch-action: manipulation;
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
      }

      .main::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: var(--glass-radius, 26px);
      }

      .main:focus-visible::after {
        outline: 2px solid var(--primary-color, #03a9f4);
        outline-offset: -3px;
      }

      glass-slider {
        flex: none;
        --glass-slider-color: var(--glass-active-color, var(--_light-color, #ffb52e));
      }

      glass-slider[variant='capsule'] {
        position: relative;
        z-index: 1;
      }

      /* No vidro claro, a cor escurece um pouco para manter o contraste. */
      :host(:not([dark])) glass-slider {
        --glass-slider-color: var(
          --glass-active-color,
          color-mix(in srgb, var(--_light-color, #ffab0f), #000 5%)
        );
      }

      .main.draggable {
        touch-action: pan-y;
      }

      .percent {
        position: absolute;
        top: 16px;
        right: 18px;
        display: flex;
        align-items: center;
        height: 40px;
        font-size: 30px;
        font-weight: 600;
        letter-spacing: -0.02em;
        line-height: 1;
        font-variant-numeric: tabular-nums;
        transition: opacity 400ms ease;
      }

      .percent small {
        margin-inline-start: 2px;
        font-size: 16px;
        font-weight: 600;
        opacity: 0.7;
      }

      .percent.off {
        opacity: 0.35;
      }

      /* Sobre a luz, o texto precisa de contraste em qualquer cor. */
      .tile.active .draggable .secondary {
        color: inherit;
        opacity: 0.8;
      }

      :host([dark]) .tile.active .draggable {
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.45);
      }

      @media (hover: hover) {
        .tile:has(> .main:hover) {
          transform: translateY(-2px);
          box-shadow:
            var(--_tile-shadow),
            0 14px 40px rgba(0, 0, 0, 0.16);
        }

        .main:hover .icon {
          transform: scale(1.06);
        }
      }

      .tile:has(> .main:active) {
        transform: scale(0.97);
        box-shadow:
          var(--_tile-shadow),
          0 4px 16px rgba(0, 0, 0, 0.1);
        transition-duration: 140ms, 140ms, 400ms, 400ms;
      }

      .main:active .icon {
        transform: scale(0.94);
        transition-duration: 140ms;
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
        .tile:has(> .main:hover),
        .tile:has(> .main:active) {
          transform: none;
          transition: none;
        }

        .main .icon,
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
var so, co = {
	entity: "Entidade do volume (L)",
	name: "Nome",
	capacity: "Capacidade da caixa (L)",
	percent_entity: "Entidade do nível (%)"
}, lo = "M0 5 Q25 0 50 5 T100 5 T150 5 T200 5 V10 H0 Z", uo = (e) => en`
  <svg class="wave ${e} animated" viewBox="0 0 200 10" preserveAspectRatio="none">
    <path d=${lo}></path>
  </svg>
`;
function es(e) {
	return e == null || e === "";
}
function ts(e) {
	if (o(e)) return;
	let t = Number.parseFloat(e.state);
	return Number.isFinite(t) ? t : void 0;
}
var ns = class extends K {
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
			computeLabel: (e) => co[e.name]
		};
	}
	constructor() {
		super();
		let e = () => this._openMoreInfo();
		this._press = p({
			onTap: e,
			onHold: e
		});
	}
	setConfig(e) {
		if (!e || typeof e != "object") throw Error("glass-water-tank: configuração inválida.");
		let { entity: t, capacity: n, percent_entity: r } = e;
		if (!t) throw Error("glass-water-tank: a opção \"entity\" é obrigatória.");
		if (!i(t)) throw Error(`glass-water-tank: "entity" deve ter o formato dominio.nome (recebido: ${String(t)}).`);
		let a = !es(n), o = !es(r);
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
		if (t) r = ts(this.hass?.states?.[t]);
		else if (n) {
			let t = ts(e);
			r = t === void 0 ? void 0 : t / n * 100;
		}
		return r === void 0 ? void 0 : Math.min(100, Math.max(0, r));
	}
	_openMoreInfo() {
		this._config && this.hass?.states?.[this._config.entity] && d(this, this._config.entity);
	}
	render() {
		if (!this._config || !this.hass) return z;
		let e = this.hass.states?.[this._config.entity];
		if (!e) return L`
        <div class="glass warning" role="alert">
          <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
          <span>Entidade não encontrada: ${this._config.entity}</span>
        </div>
      `;
		let t = o(e), n = l(e, this._config), r = c(this.hass, e), i = this._percent(e), a = i === void 0 ? void 0 : Math.round(i), s = this._press;
		return L`
      <button
        type="button"
        class="glass tile ${t ? "unavailable" : ""}"
        aria-label="${n}: ${r}${a === void 0 ? "" : `, ${a}%`}"
        @click=${s.click}
        @pointerdown=${s.pointerdown}
        @pointermove=${s.pointermove}
        @pointerup=${s.pointerup}
        @pointercancel=${s.pointercancel}
        @pointerleave=${s.pointerleave}
        @contextmenu=${s.contextmenu}
      >
        <span
          class="water animated ${i ? "" : "empty"}"
          style="--level: ${i ?? 0}"
          aria-hidden="true"
        >
          ${uo("back")}${uo("front")}
        </span>
        <span class="percent">
          ${a === void 0 ? z : L`${a}<small>%</small>`}
        </span>
        <span class="text">
          <span class="name">${n}</span>
          <span class="state secondary">${r}</span>
        </span>
      </button>
    `;
	}
};
so = ns, so.properties = {
	hass: { attribute: !1 },
	_config: { state: !0 }
}, so.styles = [
	Z,
	Q,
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
], e("glass-tile", oo, {
	name: "Glass Tile",
	description: "Botão de vidro fosco com ícone, nome e estado."
}), e("glass-water-tank", ns, {
	name: "Glass Water Tank",
	description: "Caixa d'água com nível animado, nome e volume em litros."
}), e("glass-camera", aa, {
	name: "Glass Camera",
	description: "Câmera com imagem atualizada a cada 10 s e vídeo ao vivo ao tocar."
});
