import { i as __toESM, r as __exportAll, t as require_react } from "./react-B35R_oEX.js";
import { t as require_jsx_runtime } from "./jsx-runtime-De3RprTE.js";
import { A as D, Ct as TextSelection, Ht as offset, Rt as flip, Ut as shift, _ as q, d as P, h as Z, i as B, l as M, n as t, o as G, p as U, s as K, t as v, u as N, v as z } from "./comments-CeNCQakc.js";
//#region node_modules/@blocknote/react/dist/FloatingComposerController-D-j-wzDn.js
var FloatingComposerController_D_j_wzDn_exports = /* @__PURE__ */ __exportAll({
	n: () => b,
	r: () => y,
	t: () => x
});
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function y() {
	let e = M(), n = N(v), o = z(), s = B(), d = K({
		trailingBlock: !1,
		dictionary: {
			...s,
			placeholders: { emptyDocument: s.placeholders.new_comment }
		},
		schema: n.commentEditorSchema || Z
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(o.Comments.Card, {
		className: "bn-thread",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(q, {
			autoFocus: !0,
			editable: !0,
			editor: d,
			actions: ({ isEmpty: t }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(o.Generic.Toolbar.Root, {
				className: D("bn-action-toolbar", "bn-comment-actions"),
				variant: "action-toolbar",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(o.Generic.Toolbar.Button, {
					className: "bn-button",
					mainTooltip: s.comments.save_button_text,
					variant: "compact",
					isDisabled: t,
					onClick: async () => {
						await n.createThread({ initialComment: { body: d.document } }), n.stopPendingComment(), e.transact((e) => {
							e.setSelection(TextSelection.create(e.doc, e.selection.to));
						}), e.focus();
					},
					children: s.comments.save_button_text
				})
			})
		})
	});
}
var b = /* @__PURE__ */ t({ default: () => x });
function x(e) {
	let r = M(), a = N(v), c = P(v, {
		editor: r,
		selector: (e) => e.pendingComment
	}), l = U({
		editor: r,
		selector: ({ editor: e }) => c ? {
			from: e.prosemirrorState.selection.from,
			to: e.prosemirrorState.selection.to
		} : void 0
	}), u = (0, import_react.useMemo)(() => ({
		...e.floatingUIOptions,
		useFloatingOptions: {
			open: !!c,
			onOpenChange: (e) => {
				e || (a.stopPendingComment(), r.focus());
			},
			placement: "bottom",
			middleware: [
				offset(10),
				shift(),
				flip()
			],
			...e.floatingUIOptions?.useFloatingOptions
		},
		focusManagerProps: { disabled: !1 },
		elementProps: {
			style: { zIndex: 60 },
			...e.floatingUIOptions?.elementProps
		}
	}), [
		a,
		r,
		c,
		e.floatingUIOptions
	]), g = e.floatingComposer || y;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(G, {
		position: l,
		portalElement: e.portalElement,
		...u,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(g, {})
	});
}
//#endregion
export { x as n, y as r, FloatingComposerController_D_j_wzDn_exports as t };

//# sourceMappingURL=FloatingComposerController-D-j-wzDn-CGgqZMF8.js.map