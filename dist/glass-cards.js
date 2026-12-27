var f = /* @__PURE__ */ new Set([
	"light",
	"switch",
	"fan",
	"input_boolean"
]), te = /* @__PURE__ */ new Set([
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
]), ue = /^[a-z0-9_]+\.[a-z0-9_]+$/, de = 10;
function i(e) {
	return typeof e == "string" && ue.test(e);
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
function d({ onTap: e, onHold: t }) {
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
			Math.hypot(t, r) > de && o();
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
var p = globalThis, m = p.ShadowRoot && (p.ShadyCSS === void 0 || p.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, h = Symbol(), g = /* @__PURE__ */ new WeakMap(), _ = class {
	constructor(e, t, n) {
		if (this._$cssResult$ = !0, n !== h) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, t = this.t;
		if (m && e === void 0) {
			let n = t !== void 0 && t.length === 1;
			n && (e = g.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), n && g.set(t, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, ee = (e) => new _(typeof e == "string" ? e : e + "", void 0, h), t = (e, ...t) => new _(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, h), ne = (e, t) => {
	if (m) e.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let n of t) {
		let t = document.createElement("style"), r = p.litNonce;
		r !== void 0 && t.setAttribute("nonce", r), t.textContent = n.cssText, e.appendChild(t);
	}
}, re = m ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return ee(t);
})(e) : e, 
// node_modules/@lit/reactive-element/reactive-element.js
{ is: ie, defineProperty: ae, getOwnPropertyDescriptor: oe, getOwnPropertyNames: se, getOwnPropertySymbols: ce, getPrototypeOf: le } = Object, n = globalThis, r = n.trustedTypes, et = r ? r.emptyScript : "", tt = n.reactiveElementPolyfillSupport, v = (e, t) => e, y = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? et : null;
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
}, b = (e, t) => !ie(e, t), x = {
	attribute: !0,
	type: String,
	converter: y,
	reflect: !1,
	useDefault: !1,
	hasChanged: b
};
Symbol.metadata ??= Symbol("metadata"), n.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var S = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = x) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && ae(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = oe(this.prototype, e) ?? {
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
		return this.elementProperties.get(e) ?? x;
	}
	static _$Ei() {
		if (this.hasOwnProperty(v("elementProperties"))) return;
		let e = le(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(v("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(v("properties"))) {
			let e = this.properties, t = [...se(e), ...ce(e)];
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
			for (let e of n) t.unshift(re(e));
		} else e !== void 0 && t.push(re(e));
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
		return ne(e, this.constructor.elementStyles), e;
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
			let i = (n.converter?.toAttribute === void 0 ? y : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? y : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? b)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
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
S.elementStyles = [], S.shadowRootOptions = { mode: "open" }, S[v("elementProperties")] = /* @__PURE__ */ new Map(), S[v("finalized")] = /* @__PURE__ */ new Map(), tt?.({ ReactiveElement: S }), (n.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var C = globalThis, nt = (e) => e, w = C.trustedTypes, rt = w ? w.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, it = "$lit$", T = `lit$${Math.random().toFixed(9).slice(2)}$`, E = "?" + T, at = `<${E}>`, D = document, O = () => D.createComment(""), k = (e) => e === null || typeof e != "object" && typeof e != "function", A = Array.isArray, j = "[ 	\n\f\r]", M = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, N = /-->/g, P = />/g, F = RegExp(`>|${j}(?:([^\\s"'>=/]+)(${j}*=${j}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), I = /'/g, L = /"/g, R = /^(?:script|style|textarea|title)$/i, z = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), B = z(1), ot = z(2), V = Symbol.for("lit-noChange"), H = Symbol.for("lit-nothing"), U = /* @__PURE__ */ new WeakMap(), W = D.createTreeWalker(D, 129);
function G(e, t) {
	if (!A(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return rt === void 0 ? t : rt.createHTML(t);
}
var st = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = M;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, (c = o.exec(n)) !== null);) u = o.lastIndex, o === M ? c[1] === "!--" ? o = N : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = F) : (R.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = F) : o = P : o === F ? c[0] === ">" ? (o = i ?? M, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? F : c[3] === "\"" ? L : I) : o === L || o === I ? o = F : o === N || o === P ? o = M : (o = F, i = void 0);
		let d = o === F && e[t + 1].startsWith("/>") ? " " : "";
		a += o === M ? n + at : l >= 0 ? (r.push(s), n.slice(0, l) + it + n.slice(l) + T + d) : n + T + (l === -2 ? t : d);
	}
	return [G(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, K = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = st(t, n);
		if (this.el = e.createElement(l, r), W.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = W.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(it)) {
					let t = u[o++], n = i.getAttribute(e).split(T), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? lt : r[1] === "?" ? ut : r[1] === "@" ? dt : Y
					}), i.removeAttribute(e);
				} else e.startsWith(T) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (R.test(i.tagName)) {
					let e = i.textContent.split(T), t = e.length - 1;
					if (t > 0) {
						i.textContent = w ? w.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], O()), W.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], O());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === E) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(T, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += T.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = D.createElement("template");
		return n.innerHTML = e, n;
	}
};
function q(e, t, n = e, r) {
	if (t === V) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = k(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e))._$AT(e, n, r), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = q(e, i._$AS(e, t.values), i, r)), t;
}
var ct = class {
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
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? D).importNode(t, !0);
		W.currentNode = r;
		let i = W.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new J(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new en(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = W.nextNode(), a++);
		}
		return W.currentNode = D, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, J = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = H, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
		e = q(this, e, t), k(e) ? e === H || e == null || e === "" ? (this._$AH !== H && this._$AR(), this._$AH = H) : e !== this._$AH && e !== V && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? ((e) => A(e) || typeof e?.[Symbol.iterator] == "function")(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== H && k(this._$AH) ? this._$AA.nextSibling.data = e : this.T(D.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = K.createElement(G(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new ct(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = U.get(e.strings);
		return t === void 0 && U.set(e.strings, t = new K(e)), t;
	}
	k(t) {
		A(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(O()), this.O(O()), this, this.options)) : r = n[i], r._$AI(a), i++;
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
}, Y = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = H, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = H;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = q(this, e, t, 0), (a = !k(e) || e !== this._$AH && e !== V) && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) (s = q(this, r[n + o], t, o)) === V && (s = this._$AH[o]), a ||= !k(s) || s !== this._$AH[o], s === H ? e = H : e !== H && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === H ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, lt = class extends Y {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === H ? void 0 : e;
	}
}, ut = class extends Y {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== H);
	}
}, dt = class extends Y {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = q(this, e, t, 0) ?? H) === V) return;
		let n = this._$AH, r = e === H && n !== H || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== H && (n === H || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, en = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		q(this, e);
	}
};
(0, C.litHtmlPolyfillSupport)?.(K, J), (C.litHtmlVersions ??= []).push("3.3.3");
var tn = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new J(t.insertBefore(O(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, 
// node_modules/lit-element/lit-element.js
X = globalThis, Z = class extends S {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = tn(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return V;
	}
};
Z._$litElement$ = !0, Z.finalized = !0, X.litElementHydrateSupport?.({ LitElement: Z }), (0, X.litElementPolyfillSupport)?.({ LitElement: Z }), (X.litElementVersions ??= []).push("4.2.2");
// src/styles.ts
var nn = t`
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
`, rn = t`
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
// src/cards/glass-tile.ts
Q, an = {
	entity: "Entidade",
	name: "Nome",
	icon: "Ícone",
	svg: "SVG (URL, pode ser animado)",
	svg_active: "SVG quando ligado (URL)"
}, on = class extends Z {
	static getStubConfig(e, t = [], n = []) {
		let r = [...t, ...n];
		return { entity: r.find((e) => f.has(a(e))) ?? r[0] ?? "" };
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
			computeLabel: (e) => an[e.name]
		};
	}
	constructor() {
		super(), this._press = d({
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
		!o(e) && f.has(a(t)) ? function(e, t) {
			return e.callService("homeassistant", "toggle", { entity_id: t });
		}(this.hass, t) : u(this, t);
	}
	_handleHold() {
		this._stateObj && this._config && u(this, this._config.entity);
	}
	render() {
		if (!this._config || !this.hass) return H;
		let e = this._stateObj;
		if (!e) return B`
        <div class="glass warning" role="alert">
          <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
          <span>Entidade não encontrada: ${this._config.entity}</span>
        </div>
      `;
		let t = o(e), n = !t && !!e && te.has(e.state), r = c(e, this._config), i = s(this.hass, e), l = !t && f.has(a(this._config.entity)), u = this._press, d = n && this._config.svg_active?.trim() || this._config.svg?.trim();
		return B`
      <button
        type="button"
        class="glass tile ${n ? "active" : ""} ${t ? "unavailable" : ""}"
        aria-label="${r}: ${i}"
        aria-pressed=${l ? String(n) : H}
        @click=${u.click}
        @pointerdown=${u.pointerdown}
        @pointermove=${u.pointermove}
        @pointerup=${u.pointerup}
        @pointercancel=${u.pointercancel}
        @pointerleave=${u.pointerleave}
        @contextmenu=${u.contextmenu}
      >
        <span class="icon">
          ${d ? B`<img src=${d} alt="" draggable="false" />` : B`<ha-state-icon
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
Q = on, Q.properties = {
	hass: { attribute: !1 },
	_config: { state: !0 }
}, Q.styles = [
	nn,
	rn,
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
var $, sn = {
	entity: "Entidade do volume (L)",
	name: "Nome",
	capacity: "Capacidade da caixa (L)",
	percent_entity: "Entidade do nível (%)"
}, cn = "M0 5 Q25 0 50 5 T100 5 T150 5 T200 5 V10 H0 Z", ln = (e) => ot`
  <svg class="wave ${e} animated" viewBox="0 0 200 10" preserveAspectRatio="none">
    <path d=${cn}></path>
  </svg>
`;
function un(e) {
	return e == null || e === "";
}
function dn(e) {
	if (o(e)) return;
	let t = Number.parseFloat(e.state);
	return Number.isFinite(t) ? t : void 0;
}
var er = class extends Z {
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
			computeLabel: (e) => sn[e.name]
		};
	}
	constructor() {
		super();
		let e = () => this._openMoreInfo();
		this._press = d({
			onTap: e,
			onHold: e
		});
	}
	setConfig(e) {
		if (!e || typeof e != "object") throw Error("glass-water-tank: configuração inválida.");
		let { entity: t, capacity: n, percent_entity: r } = e;
		if (!t) throw Error("glass-water-tank: a opção \"entity\" é obrigatória.");
		if (!i(t)) throw Error(`glass-water-tank: "entity" deve ter o formato dominio.nome (recebido: ${String(t)}).`);
		let a = !un(n), o = !un(r);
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
		if (t) r = dn(this.hass?.states?.[t]);
		else if (n) {
			let t = dn(e);
			r = t === void 0 ? void 0 : t / n * 100;
		}
		return r === void 0 ? void 0 : Math.min(100, Math.max(0, r));
	}
	_openMoreInfo() {
		this._config && this.hass?.states?.[this._config.entity] && u(this, this._config.entity);
	}
	render() {
		if (!this._config || !this.hass) return H;
		let e = this.hass.states?.[this._config.entity];
		if (!e) return B`
        <div class="glass warning" role="alert">
          <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
          <span>Entidade não encontrada: ${this._config.entity}</span>
        </div>
      `;
		let t = o(e), n = c(e, this._config), r = s(this.hass, e), i = this._percent(e), a = i === void 0 ? void 0 : Math.round(i), l = this._press;
		return B`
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
          ${ln("back")}${ln("front")}
        </span>
        <span class="percent">
          ${a === void 0 ? H : B`${a}<small>%</small>`}
        </span>
        <span class="text">
          <span class="name">${n}</span>
          <span class="state secondary">${r}</span>
        </span>
      </button>
    `;
	}
};
$ = er, $.properties = {
	hass: { attribute: !1 },
	_config: { state: !0 }
}, $.styles = [
	nn,
	rn,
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
], e("glass-tile", on, {
	name: "Glass Tile",
	description: "Botão de vidro fosco com ícone, nome e estado."
}), e("glass-water-tank", er, {
	name: "Glass Water Tank",
	description: "Caixa d'água com nível animado, nome e volume em litros."
});
