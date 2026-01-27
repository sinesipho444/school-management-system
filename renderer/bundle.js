var app = (function () {
	'use strict';

	/** @returns {void} */
	function noop$3() {}

	/**
	 * @template T
	 * @template S
	 * @param {T} tar
	 * @param {S} src
	 * @returns {T & S}
	 */
	function assign(tar, src) {
		// @ts-ignore
		for (const k in src) tar[k] = src[k];
		return /** @type {T & S} */ (tar);
	}

	function run(fn) {
		return fn();
	}

	function blank_object() {
		return Object.create(null);
	}

	/**
	 * @param {Function[]} fns
	 * @returns {void}
	 */
	function run_all(fns) {
		fns.forEach(run);
	}

	/**
	 * @param {any} thing
	 * @returns {thing is Function}
	 */
	function is_function(thing) {
		return typeof thing === 'function';
	}

	/** @returns {boolean} */
	function safe_not_equal(a, b) {
		return a != a ? b == b : a !== b || (a && typeof a === 'object') || typeof a === 'function';
	}

	/** @returns {boolean} */
	function is_empty(obj) {
		return Object.keys(obj).length === 0;
	}

	function create_slot(definition, ctx, $$scope, fn) {
		if (definition) {
			const slot_ctx = get_slot_context(definition, ctx, $$scope, fn);
			return definition[0](slot_ctx);
		}
	}

	function get_slot_context(definition, ctx, $$scope, fn) {
		return definition[1] && fn ? assign($$scope.ctx.slice(), definition[1](fn(ctx))) : $$scope.ctx;
	}

	function get_slot_changes(definition, $$scope, dirty, fn) {
		if (definition[2] && fn) {
			const lets = definition[2](fn(dirty));
			if ($$scope.dirty === undefined) {
				return lets;
			}
			if (typeof lets === 'object') {
				const merged = [];
				const len = Math.max($$scope.dirty.length, lets.length);
				for (let i = 0; i < len; i += 1) {
					merged[i] = $$scope.dirty[i] | lets[i];
				}
				return merged;
			}
			return $$scope.dirty | lets;
		}
		return $$scope.dirty;
	}

	/** @returns {void} */
	function update_slot_base(
		slot,
		slot_definition,
		ctx,
		$$scope,
		slot_changes,
		get_slot_context_fn
	) {
		if (slot_changes) {
			const slot_context = get_slot_context(slot_definition, ctx, $$scope, get_slot_context_fn);
			slot.p(slot_context, slot_changes);
		}
	}

	/** @returns {any[] | -1} */
	function get_all_dirty_from_scope($$scope) {
		if ($$scope.ctx.length > 32) {
			const dirty = [];
			const length = $$scope.ctx.length / 32;
			for (let i = 0; i < length; i++) {
				dirty[i] = -1;
			}
			return dirty;
		}
		return -1;
	}

	/** @returns {{}} */
	function exclude_internal_props(props) {
		const result = {};
		for (const k in props) if (k[0] !== '$') result[k] = props[k];
		return result;
	}

	/** @returns {{}} */
	function compute_rest_props(props, keys) {
		const rest = {};
		keys = new Set(keys);
		for (const k in props) if (!keys.has(k) && k[0] !== '$') rest[k] = props[k];
		return rest;
	}

	/**
	 * @param {Node} target
	 * @param {Node} node
	 * @returns {void}
	 */
	function append(target, node) {
		target.appendChild(node);
	}

	/**
	 * @param {Node} target
	 * @param {Node} node
	 * @param {Node} [anchor]
	 * @returns {void}
	 */
	function insert(target, node, anchor) {
		target.insertBefore(node, anchor || null);
	}

	/**
	 * @param {Node} node
	 * @returns {void}
	 */
	function detach(node) {
		if (node.parentNode) {
			node.parentNode.removeChild(node);
		}
	}

	/**
	 * @returns {void} */
	function destroy_each(iterations, detaching) {
		for (let i = 0; i < iterations.length; i += 1) {
			if (iterations[i]) iterations[i].d(detaching);
		}
	}

	/**
	 * @template {keyof HTMLElementTagNameMap} K
	 * @param {K} name
	 * @returns {HTMLElementTagNameMap[K]}
	 */
	function element(name) {
		return document.createElement(name);
	}

	/**
	 * @template {keyof SVGElementTagNameMap} K
	 * @param {K} name
	 * @returns {SVGElement}
	 */
	function svg_element(name) {
		return document.createElementNS('http://www.w3.org/2000/svg', name);
	}

	/**
	 * @param {string} data
	 * @returns {Text}
	 */
	function text(data) {
		return document.createTextNode(data);
	}

	/**
	 * @returns {Text} */
	function space() {
		return text(' ');
	}

	/**
	 * @returns {Text} */
	function empty() {
		return text('');
	}

	/**
	 * @param {EventTarget} node
	 * @param {string} event
	 * @param {EventListenerOrEventListenerObject} handler
	 * @param {boolean | AddEventListenerOptions | EventListenerOptions} [options]
	 * @returns {() => void}
	 */
	function listen(node, event, handler, options) {
		node.addEventListener(event, handler, options);
		return () => node.removeEventListener(event, handler, options);
	}

	/**
	 * @returns {(event: any) => any} */
	function prevent_default(fn) {
		return function (event) {
			event.preventDefault();
			// @ts-ignore
			return fn.call(this, event);
		};
	}

	/**
	 * @param {Element} node
	 * @param {string} attribute
	 * @param {string} [value]
	 * @returns {void}
	 */
	function attr(node, attribute, value) {
		if (value == null) node.removeAttribute(attribute);
		else if (node.getAttribute(attribute) !== value) node.setAttribute(attribute, value);
	}

	/**
	 * @param {Element & ElementCSSInlineStyle} node
	 * @param {{ [x: string]: string }} attributes
	 * @returns {void}
	 */
	function set_svg_attributes(node, attributes) {
		for (const key in attributes) {
			attr(node, key, attributes[key]);
		}
	}

	/**
	 * @param {Element} element
	 * @returns {ChildNode[]}
	 */
	function children(element) {
		return Array.from(element.childNodes);
	}

	/**
	 * @param {Text} text
	 * @param {unknown} data
	 * @returns {void}
	 */
	function set_data(text, data) {
		data = '' + data;
		if (text.data === data) return;
		text.data = /** @type {string} */ (data);
	}

	/**
	 * @returns {void} */
	function set_input_value(input, value) {
		input.value = value == null ? '' : value;
	}

	/**
	 * @returns {void} */
	function select_option(select, value, mounting) {
		for (let i = 0; i < select.options.length; i += 1) {
			const option = select.options[i];
			if (option.__value === value) {
				option.selected = true;
				return;
			}
		}
		if (!mounting || value !== undefined) {
			select.selectedIndex = -1; // no option should be selected
		}
	}

	function select_value(select) {
		const selected_option = select.querySelector(':checked');
		return selected_option && selected_option.__value;
	}

	/**
	 * @returns {void} */
	function toggle_class(element, name, toggle) {
		// The `!!` is required because an `undefined` flag means flipping the current state.
		element.classList.toggle(name, !!toggle);
	}

	/**
	 * @template T
	 * @param {string} type
	 * @param {T} [detail]
	 * @param {{ bubbles?: boolean, cancelable?: boolean }} [options]
	 * @returns {CustomEvent<T>}
	 */
	function custom_event(type, detail, { bubbles = false, cancelable = false } = {}) {
		return new CustomEvent(type, { detail, bubbles, cancelable });
	}

	/**
	 * @typedef {Node & {
	 * 	claim_order?: number;
	 * 	hydrate_init?: true;
	 * 	actual_end_child?: NodeEx;
	 * 	childNodes: NodeListOf<NodeEx>;
	 * }} NodeEx
	 */

	/** @typedef {ChildNode & NodeEx} ChildNodeEx */

	/** @typedef {NodeEx & { claim_order: number }} NodeEx2 */

	/**
	 * @typedef {ChildNodeEx[] & {
	 * 	claim_info?: {
	 * 		last_index: number;
	 * 		total_claimed: number;
	 * 	};
	 * }} ChildNodeArray
	 */

	let current_component;

	/** @returns {void} */
	function set_current_component(component) {
		current_component = component;
	}

	function get_current_component() {
		if (!current_component) throw new Error('Function called outside component initialization');
		return current_component;
	}

	/**
	 * The `onMount` function schedules a callback to run as soon as the component has been mounted to the DOM.
	 * It must be called during the component's initialisation (but doesn't need to live *inside* the component;
	 * it can be called from an external module).
	 *
	 * If a function is returned _synchronously_ from `onMount`, it will be called when the component is unmounted.
	 *
	 * `onMount` does not run inside a [server-side component](https://svelte.dev/docs#run-time-server-side-component-api).
	 *
	 * https://svelte.dev/docs/svelte#onmount
	 * @template T
	 * @param {() => import('./private.js').NotFunction<T> | Promise<import('./private.js').NotFunction<T>> | (() => any)} fn
	 * @returns {void}
	 */
	function onMount(fn) {
		get_current_component().$$.on_mount.push(fn);
	}

	/**
	 * Creates an event dispatcher that can be used to dispatch [component events](https://svelte.dev/docs#template-syntax-component-directives-on-eventname).
	 * Event dispatchers are functions that can take two arguments: `name` and `detail`.
	 *
	 * Component events created with `createEventDispatcher` create a
	 * [CustomEvent](https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent).
	 * These events do not [bubble](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Building_blocks/Events#Event_bubbling_and_capture).
	 * The `detail` argument corresponds to the [CustomEvent.detail](https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent/detail)
	 * property and can contain any type of data.
	 *
	 * The event dispatcher can be typed to narrow the allowed event names and the type of the `detail` argument:
	 * ```ts
	 * const dispatch = createEventDispatcher<{
	 *  loaded: never; // does not take a detail argument
	 *  change: string; // takes a detail argument of type string, which is required
	 *  optional: number | null; // takes an optional detail argument of type number
	 * }>();
	 * ```
	 *
	 * https://svelte.dev/docs/svelte#createeventdispatcher
	 * @template {Record<string, any>} [EventMap=any]
	 * @returns {import('./public.js').EventDispatcher<EventMap>}
	 */
	function createEventDispatcher() {
		const component = get_current_component();
		return (type, detail, { cancelable = false } = {}) => {
			const callbacks = component.$$.callbacks[type];
			if (callbacks) {
				// TODO are there situations where events could be dispatched
				// in a server (non-DOM) environment?
				const event = custom_event(/** @type {string} */ (type), detail, { cancelable });
				callbacks.slice().forEach((fn) => {
					fn.call(component, event);
				});
				return !event.defaultPrevented;
			}
			return true;
		};
	}

	const dirty_components = [];
	const binding_callbacks = [];

	let render_callbacks = [];

	const flush_callbacks = [];

	const resolved_promise = /* @__PURE__ */ Promise.resolve();

	let update_scheduled = false;

	/** @returns {void} */
	function schedule_update() {
		if (!update_scheduled) {
			update_scheduled = true;
			resolved_promise.then(flush);
		}
	}

	/** @returns {void} */
	function add_render_callback(fn) {
		render_callbacks.push(fn);
	}

	/** @returns {void} */
	function add_flush_callback(fn) {
		flush_callbacks.push(fn);
	}

	// flush() calls callbacks in this order:
	// 1. All beforeUpdate callbacks, in order: parents before children
	// 2. All bind:this callbacks, in reverse order: children before parents.
	// 3. All afterUpdate callbacks, in order: parents before children. EXCEPT
	//    for afterUpdates called during the initial onMount, which are called in
	//    reverse order: children before parents.
	// Since callbacks might update component values, which could trigger another
	// call to flush(), the following steps guard against this:
	// 1. During beforeUpdate, any updated components will be added to the
	//    dirty_components array and will cause a reentrant call to flush(). Because
	//    the flush index is kept outside the function, the reentrant call will pick
	//    up where the earlier call left off and go through all dirty components. The
	//    current_component value is saved and restored so that the reentrant call will
	//    not interfere with the "parent" flush() call.
	// 2. bind:this callbacks cannot trigger new flush() calls.
	// 3. During afterUpdate, any updated components will NOT have their afterUpdate
	//    callback called a second time; the seen_callbacks set, outside the flush()
	//    function, guarantees this behavior.
	const seen_callbacks = new Set();

	let flushidx = 0; // Do *not* move this inside the flush() function

	/** @returns {void} */
	function flush() {
		// Do not reenter flush while dirty components are updated, as this can
		// result in an infinite loop. Instead, let the inner flush handle it.
		// Reentrancy is ok afterwards for bindings etc.
		if (flushidx !== 0) {
			return;
		}
		const saved_component = current_component;
		do {
			// first, call beforeUpdate functions
			// and update components
			try {
				while (flushidx < dirty_components.length) {
					const component = dirty_components[flushidx];
					flushidx++;
					set_current_component(component);
					update(component.$$);
				}
			} catch (e) {
				// reset dirty state to not end up in a deadlocked state and then rethrow
				dirty_components.length = 0;
				flushidx = 0;
				throw e;
			}
			set_current_component(null);
			dirty_components.length = 0;
			flushidx = 0;
			while (binding_callbacks.length) binding_callbacks.pop()();
			// then, once components are updated, call
			// afterUpdate functions. This may cause
			// subsequent updates...
			for (let i = 0; i < render_callbacks.length; i += 1) {
				const callback = render_callbacks[i];
				if (!seen_callbacks.has(callback)) {
					// ...so guard against infinite loops
					seen_callbacks.add(callback);
					callback();
				}
			}
			render_callbacks.length = 0;
		} while (dirty_components.length);
		while (flush_callbacks.length) {
			flush_callbacks.pop()();
		}
		update_scheduled = false;
		seen_callbacks.clear();
		set_current_component(saved_component);
	}

	/** @returns {void} */
	function update($$) {
		if ($$.fragment !== null) {
			$$.update();
			run_all($$.before_update);
			const dirty = $$.dirty;
			$$.dirty = [-1];
			$$.fragment && $$.fragment.p($$.ctx, dirty);
			$$.after_update.forEach(add_render_callback);
		}
	}

	/**
	 * Useful for example to execute remaining `afterUpdate` callbacks before executing `destroy`.
	 * @param {Function[]} fns
	 * @returns {void}
	 */
	function flush_render_callbacks(fns) {
		const filtered = [];
		const targets = [];
		render_callbacks.forEach((c) => (fns.indexOf(c) === -1 ? filtered.push(c) : targets.push(c)));
		targets.forEach((c) => c());
		render_callbacks = filtered;
	}

	const outroing = new Set();

	/**
	 * @type {Outro}
	 */
	let outros;

	/**
	 * @returns {void} */
	function group_outros() {
		outros = {
			r: 0,
			c: [],
			p: outros // parent group
		};
	}

	/**
	 * @returns {void} */
	function check_outros() {
		if (!outros.r) {
			run_all(outros.c);
		}
		outros = outros.p;
	}

	/**
	 * @param {import('./private.js').Fragment} block
	 * @param {0 | 1} [local]
	 * @returns {void}
	 */
	function transition_in(block, local) {
		if (block && block.i) {
			outroing.delete(block);
			block.i(local);
		}
	}

	/**
	 * @param {import('./private.js').Fragment} block
	 * @param {0 | 1} local
	 * @param {0 | 1} [detach]
	 * @param {() => void} [callback]
	 * @returns {void}
	 */
	function transition_out(block, local, detach, callback) {
		if (block && block.o) {
			if (outroing.has(block)) return;
			outroing.add(block);
			outros.c.push(() => {
				outroing.delete(block);
				if (callback) {
					if (detach) block.d(1);
					callback();
				}
			});
			block.o(local);
		} else if (callback) {
			callback();
		}
	}

	/** @typedef {1} INTRO */
	/** @typedef {0} OUTRO */
	/** @typedef {{ direction: 'in' | 'out' | 'both' }} TransitionOptions */
	/** @typedef {(node: Element, params: any, options: TransitionOptions) => import('../transition/public.js').TransitionConfig} TransitionFn */

	/**
	 * @typedef {Object} Outro
	 * @property {number} r
	 * @property {Function[]} c
	 * @property {Object} p
	 */

	/**
	 * @typedef {Object} PendingProgram
	 * @property {number} start
	 * @property {INTRO|OUTRO} b
	 * @property {Outro} [group]
	 */

	/**
	 * @typedef {Object} Program
	 * @property {number} a
	 * @property {INTRO|OUTRO} b
	 * @property {1|-1} d
	 * @property {number} duration
	 * @property {number} start
	 * @property {number} end
	 * @property {Outro} [group]
	 */

	// general each functions:

	function ensure_array_like(array_like_or_iterator) {
		return array_like_or_iterator?.length !== undefined
			? array_like_or_iterator
			: Array.from(array_like_or_iterator);
	}

	/** @returns {void} */
	function outro_and_destroy_block(block, lookup) {
		transition_out(block, 1, 1, () => {
			lookup.delete(block.key);
		});
	}

	/** @returns {any[]} */
	function update_keyed_each(
		old_blocks,
		dirty,
		get_key,
		dynamic,
		ctx,
		list,
		lookup,
		node,
		destroy,
		create_each_block,
		next,
		get_context
	) {
		let o = old_blocks.length;
		let n = list.length;
		let i = o;
		const old_indexes = {};
		while (i--) old_indexes[old_blocks[i].key] = i;
		const new_blocks = [];
		const new_lookup = new Map();
		const deltas = new Map();
		const updates = [];
		i = n;
		while (i--) {
			const child_ctx = get_context(ctx, list, i);
			const key = get_key(child_ctx);
			let block = lookup.get(key);
			if (!block) {
				block = create_each_block(key, child_ctx);
				block.c();
			} else if (dynamic) {
				// defer updates until all the DOM shuffling is done
				updates.push(() => block.p(child_ctx, dirty));
			}
			new_lookup.set(key, (new_blocks[i] = block));
			if (key in old_indexes) deltas.set(key, Math.abs(i - old_indexes[key]));
		}
		const will_move = new Set();
		const did_move = new Set();
		/** @returns {void} */
		function insert(block) {
			transition_in(block, 1);
			block.m(node, next);
			lookup.set(block.key, block);
			next = block.first;
			n--;
		}
		while (o && n) {
			const new_block = new_blocks[n - 1];
			const old_block = old_blocks[o - 1];
			const new_key = new_block.key;
			const old_key = old_block.key;
			if (new_block === old_block) {
				// do nothing
				next = new_block.first;
				o--;
				n--;
			} else if (!new_lookup.has(old_key)) {
				// remove old block
				destroy(old_block, lookup);
				o--;
			} else if (!lookup.has(new_key) || will_move.has(new_key)) {
				insert(new_block);
			} else if (did_move.has(old_key)) {
				o--;
			} else if (deltas.get(new_key) > deltas.get(old_key)) {
				did_move.add(new_key);
				insert(new_block);
			} else {
				will_move.add(old_key);
				o--;
			}
		}
		while (o--) {
			const old_block = old_blocks[o];
			if (!new_lookup.has(old_block.key)) destroy(old_block, lookup);
		}
		while (n) insert(new_blocks[n - 1]);
		run_all(updates);
		return new_blocks;
	}

	/** @returns {{}} */
	function get_spread_update(levels, updates) {
		const update = {};
		const to_null_out = {};
		const accounted_for = { $$scope: 1 };
		let i = levels.length;
		while (i--) {
			const o = levels[i];
			const n = updates[i];
			if (n) {
				for (const key in o) {
					if (!(key in n)) to_null_out[key] = 1;
				}
				for (const key in n) {
					if (!accounted_for[key]) {
						update[key] = n[key];
						accounted_for[key] = 1;
					}
				}
				levels[i] = n;
			} else {
				for (const key in o) {
					accounted_for[key] = 1;
				}
			}
		}
		for (const key in to_null_out) {
			if (!(key in update)) update[key] = undefined;
		}
		return update;
	}

	function get_spread_object(spread_props) {
		return typeof spread_props === 'object' && spread_props !== null ? spread_props : {};
	}

	/** @returns {void} */
	function bind(component, name, callback) {
		const index = component.$$.props[name];
		if (index !== undefined) {
			component.$$.bound[index] = callback;
			callback(component.$$.ctx[index]);
		}
	}

	/** @returns {void} */
	function create_component(block) {
		block && block.c();
	}

	/** @returns {void} */
	function mount_component(component, target, anchor) {
		const { fragment, after_update } = component.$$;
		fragment && fragment.m(target, anchor);
		// onMount happens before the initial afterUpdate
		add_render_callback(() => {
			const new_on_destroy = component.$$.on_mount.map(run).filter(is_function);
			// if the component was destroyed immediately
			// it will update the `$$.on_destroy` reference to `null`.
			// the destructured on_destroy may still reference to the old array
			if (component.$$.on_destroy) {
				component.$$.on_destroy.push(...new_on_destroy);
			} else {
				// Edge case - component was destroyed immediately,
				// most likely as a result of a binding initialising
				run_all(new_on_destroy);
			}
			component.$$.on_mount = [];
		});
		after_update.forEach(add_render_callback);
	}

	/** @returns {void} */
	function destroy_component(component, detaching) {
		const $$ = component.$$;
		if ($$.fragment !== null) {
			flush_render_callbacks($$.after_update);
			run_all($$.on_destroy);
			$$.fragment && $$.fragment.d(detaching);
			// TODO null out other refs, including component.$$ (but need to
			// preserve final state?)
			$$.on_destroy = $$.fragment = null;
			$$.ctx = [];
		}
	}

	/** @returns {void} */
	function make_dirty(component, i) {
		if (component.$$.dirty[0] === -1) {
			dirty_components.push(component);
			schedule_update();
			component.$$.dirty.fill(0);
		}
		component.$$.dirty[(i / 31) | 0] |= 1 << i % 31;
	}

	// TODO: Document the other params
	/**
	 * @param {SvelteComponent} component
	 * @param {import('./public.js').ComponentConstructorOptions} options
	 *
	 * @param {import('./utils.js')['not_equal']} not_equal Used to compare props and state values.
	 * @param {(target: Element | ShadowRoot) => void} [append_styles] Function that appends styles to the DOM when the component is first initialised.
	 * This will be the `add_css` function from the compiled component.
	 *
	 * @returns {void}
	 */
	function init(
		component,
		options,
		instance,
		create_fragment,
		not_equal,
		props,
		append_styles = null,
		dirty = [-1]
	) {
		const parent_component = current_component;
		set_current_component(component);
		/** @type {import('./private.js').T$$} */
		const $$ = (component.$$ = {
			fragment: null,
			ctx: [],
			// state
			props,
			update: noop$3,
			not_equal,
			bound: blank_object(),
			// lifecycle
			on_mount: [],
			on_destroy: [],
			on_disconnect: [],
			before_update: [],
			after_update: [],
			context: new Map(options.context || (parent_component ? parent_component.$$.context : [])),
			// everything else
			callbacks: blank_object(),
			dirty,
			skip_bound: false,
			root: options.target || parent_component.$$.root
		});
		append_styles && append_styles($$.root);
		let ready = false;
		$$.ctx = instance
			? instance(component, options.props || {}, (i, ret, ...rest) => {
					const value = rest.length ? rest[0] : ret;
					if ($$.ctx && not_equal($$.ctx[i], ($$.ctx[i] = value))) {
						if (!$$.skip_bound && $$.bound[i]) $$.bound[i](value);
						if (ready) make_dirty(component, i);
					}
					return ret;
			  })
			: [];
		$$.update();
		ready = true;
		run_all($$.before_update);
		// `false` as a special case of no DOM component
		$$.fragment = create_fragment ? create_fragment($$.ctx) : false;
		if (options.target) {
			if (options.hydrate) {
				// TODO: what is the correct type here?
				// @ts-expect-error
				const nodes = children(options.target);
				$$.fragment && $$.fragment.l(nodes);
				nodes.forEach(detach);
			} else {
				// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
				$$.fragment && $$.fragment.c();
			}
			if (options.intro) transition_in(component.$$.fragment);
			mount_component(component, options.target, options.anchor);
			flush();
		}
		set_current_component(parent_component);
	}

	/**
	 * Base class for Svelte components. Used when dev=false.
	 *
	 * @template {Record<string, any>} [Props=any]
	 * @template {Record<string, any>} [Events=any]
	 */
	class SvelteComponent {
		/**
		 * ### PRIVATE API
		 *
		 * Do not use, may change at any time
		 *
		 * @type {any}
		 */
		$$ = undefined;
		/**
		 * ### PRIVATE API
		 *
		 * Do not use, may change at any time
		 *
		 * @type {any}
		 */
		$$set = undefined;

		/** @returns {void} */
		$destroy() {
			destroy_component(this, 1);
			this.$destroy = noop$3;
		}

		/**
		 * @template {Extract<keyof Events, string>} K
		 * @param {K} type
		 * @param {((e: Events[K]) => void) | null | undefined} callback
		 * @returns {() => void}
		 */
		$on(type, callback) {
			if (!is_function(callback)) {
				return noop$3;
			}
			const callbacks = this.$$.callbacks[type] || (this.$$.callbacks[type] = []);
			callbacks.push(callback);
			return () => {
				const index = callbacks.indexOf(callback);
				if (index !== -1) callbacks.splice(index, 1);
			};
		}

		/**
		 * @param {Partial<Props>} props
		 * @returns {void}
		 */
		$set(props) {
			if (this.$$set && !is_empty(props)) {
				this.$$.skip_bound = true;
				this.$$set(props);
				this.$$.skip_bound = false;
			}
		}
	}

	/**
	 * @typedef {Object} CustomElementPropDefinition
	 * @property {string} [attribute]
	 * @property {boolean} [reflect]
	 * @property {'String'|'Boolean'|'Number'|'Array'|'Object'} [type]
	 */

	// generated during release, do not modify

	const PUBLIC_VERSION = '4';

	if (typeof window !== 'undefined')
		// @ts-ignore
		(window.__svelte || (window.__svelte = { v: new Set() })).v.add(PUBLIC_VERSION);

	/* renderer\pages\Login.svelte generated by Svelte v4.2.20 */

	function create_if_block$7(ctx) {
		let div;
		let t;

		return {
			c() {
				div = element("div");
				t = text(/*error*/ ctx[2]);
				attr(div, "class", "error svelte-aab26u");
			},
			m(target, anchor) {
				insert(target, div, anchor);
				append(div, t);
			},
			p(ctx, dirty) {
				if (dirty & /*error*/ 4) set_data(t, /*error*/ ctx[2]);
			},
			d(detaching) {
				if (detaching) {
					detach(div);
				}
			}
		};
	}

	function create_fragment$b(ctx) {
		let div2;
		let div1;
		let div0;
		let t0;
		let input0;
		let t1;
		let input1;
		let t2;
		let button;
		let t4;
		let mounted;
		let dispose;
		let if_block = /*error*/ ctx[2] && create_if_block$7(ctx);

		return {
			c() {
				div2 = element("div");
				div1 = element("div");
				div0 = element("div");
				div0.innerHTML = `<img src="./assets/top_logo.png" alt="Mbowa Admin" class="svelte-aab26u"/>`;
				t0 = space();
				input0 = element("input");
				t1 = space();
				input1 = element("input");
				t2 = space();
				button = element("button");
				button.textContent = "Login";
				t4 = space();
				if (if_block) if_block.c();
				attr(div0, "class", "logo svelte-aab26u");
				attr(input0, "placeholder", "Username");
				attr(input0, "class", "svelte-aab26u");
				attr(input1, "type", "password");
				attr(input1, "placeholder", "Password");
				attr(input1, "class", "svelte-aab26u");
				attr(button, "class", "svelte-aab26u");
				attr(div1, "class", "card svelte-aab26u");
				attr(div2, "class", "login-page svelte-aab26u");
			},
			m(target, anchor) {
				insert(target, div2, anchor);
				append(div2, div1);
				append(div1, div0);
				append(div1, t0);
				append(div1, input0);
				set_input_value(input0, /*username*/ ctx[0]);
				append(div1, t1);
				append(div1, input1);
				set_input_value(input1, /*password*/ ctx[1]);
				append(div1, t2);
				append(div1, button);
				append(div1, t4);
				if (if_block) if_block.m(div1, null);

				if (!mounted) {
					dispose = [
						listen(input0, "input", /*input0_input_handler*/ ctx[4]),
						listen(input1, "input", /*input1_input_handler*/ ctx[5]),
						listen(button, "click", /*login*/ ctx[3])
					];

					mounted = true;
				}
			},
			p(ctx, [dirty]) {
				if (dirty & /*username*/ 1 && input0.value !== /*username*/ ctx[0]) {
					set_input_value(input0, /*username*/ ctx[0]);
				}

				if (dirty & /*password*/ 2 && input1.value !== /*password*/ ctx[1]) {
					set_input_value(input1, /*password*/ ctx[1]);
				}

				if (/*error*/ ctx[2]) {
					if (if_block) {
						if_block.p(ctx, dirty);
					} else {
						if_block = create_if_block$7(ctx);
						if_block.c();
						if_block.m(div1, null);
					}
				} else if (if_block) {
					if_block.d(1);
					if_block = null;
				}
			},
			i: noop$3,
			o: noop$3,
			d(detaching) {
				if (detaching) {
					detach(div2);
				}

				if (if_block) if_block.d();
				mounted = false;
				run_all(dispose);
			}
		};
	}

	function instance$b($$self, $$props, $$invalidate) {
		const dispatch = createEventDispatcher();
		let username = "";
		let password = "";
		let error = "";

		async function login() {
			$$invalidate(2, error = "");

			if (!username || !password) {
				$$invalidate(2, error = "Enter username and password");
				return;
			}

			try {
				const result = await window.api.login({ username, password });

				if (result.success) {
					dispatch("login-success", result.user);
				} else {
					$$invalidate(2, error = result.message);
				}
			} catch(e) {
				console.error(e);
				$$invalidate(2, error = "Login failed");
			}
		}

		function input0_input_handler() {
			username = this.value;
			$$invalidate(0, username);
		}

		function input1_input_handler() {
			password = this.value;
			$$invalidate(1, password);
		}

		return [username, password, error, login, input0_input_handler, input1_input_handler];
	}

	class Login extends SvelteComponent {
		constructor(options) {
			super();
			init(this, options, instance$b, create_fragment$b, safe_not_equal, {});
		}
	}

	// Get CSS class list from a props object
	function classList(props) {
	  const {
	    beat,
	    fade,
	    beatFade,
	    bounce,
	    shake,
	    flash,
	    spin,
	    spinPulse,
	    spinReverse,
	    pulse,
	    fixedWidth,
	    inverse,
	    border,
	    listItem,
	    flip,
	    size,
	    rotation,
	    pull
	  } = props;

	  // map of CSS class names to properties
	  const classes = {
	    'fa-beat': beat,
	    'fa-fade': fade,
	    'fa-beat-fade': beatFade,
	    'fa-bounce': bounce,
	    'fa-shake': shake,
	    'fa-flash': flash,
	    'fa-spin': spin,
	    'fa-spin-reverse': spinReverse,
	    'fa-spin-pulse': spinPulse,
	    'fa-pulse': pulse,
	    'fa-fw': fixedWidth,
	    'fa-inverse': inverse,
	    'fa-border': border,
	    'fa-li': listItem,
	    'fa-flip': flip === true,
	    'fa-flip-horizontal': flip === 'horizontal' || flip === 'both',
	    'fa-flip-vertical': flip === 'vertical' || flip === 'both',
	    [`fa-${size}`]: typeof size !== 'undefined' && size !== null,
	    [`fa-rotate-${rotation}`]:
	      typeof rotation !== 'undefined' && rotation !== null && rotation !== 0,
	    [`fa-pull-${pull}`]: typeof pull !== 'undefined' && pull !== null,
	    'fa-swap-opacity': props.swapOpacity
	  };

	  // map over all the keys in the classes object
	  // return an array of the keys where the value for the key is not null
	  return Object.keys(classes)
	    .map(key => (classes[key] ? key : null))
	    .filter(key => key)
	}

	// Camelize taken from humps
	// humps is copyright © 2012+ Dom Christie
	// Released under the MIT license.

	// Performant way to determine if object coerces to a number
	function _isNumerical(obj) {
	  obj = obj - 0;

	  // eslint-disable-next-line no-self-compare
	  return obj === obj
	}

	function camelize(string) {
	  if (_isNumerical(string)) {
	    return string
	  }

	  // eslint-disable-next-line no-useless-escape
	  string = string.replace(/[\-_\s]+(.)?/g, function(match, chr) {
	    return chr ? chr.toUpperCase() : ''
	  });

	  // Ensure 1st char is always lowercase
	  return string.substr(0, 1).toLowerCase() + string.substr(1)
	}

	function styleToString(style) {
	  if (typeof style === 'string') {
	    return style
	  }

	  return Object.keys(style).reduce((acc, key) => (
	    acc + key.split(/(?=[A-Z])/).join('-').toLowerCase() + ':' + style[key] + ';'
	  ), '')
	}

	function convert(createElement, element, extraProps = {}) {
	  if (typeof element === 'string') {
	    return element
	  }

	  const children = (element.children || []).map((child) => {
	    return convert(createElement, child)
	  });

	  /* eslint-disable dot-notation */
	  const mixins = Object.keys(element.attributes || {}).reduce(
	    (acc, key) => {
	      const val = element.attributes[key];

	      if (key === 'style') {
	        acc.attrs['style'] = styleToString(val);
	      } else {
	        if (key.indexOf('aria-') === 0 || key.indexOf('data-') === 0) {
	          acc.attrs[key.toLowerCase()] = val;
	        } else {
	          acc.attrs[camelize(key)] = val;
	        }
	      }

	      return acc
	    },
	    { attrs: {} }
	  );

	  /* eslint-enable */

	  return createElement(element.tag, { ...mixins.attrs }, children)
	}

	/*!
	 * Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com
	 * License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License)
	 * Copyright 2025 Fonticons, Inc.
	 */
	function _arrayLikeToArray(r, a) {
	  (null == a || a > r.length) && (a = r.length);
	  for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
	  return n;
	}
	function _arrayWithHoles(r) {
	  if (Array.isArray(r)) return r;
	}
	function _arrayWithoutHoles(r) {
	  if (Array.isArray(r)) return _arrayLikeToArray(r);
	}
	function _classCallCheck(a, n) {
	  if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function");
	}
	function _defineProperties(e, r) {
	  for (var t = 0; t < r.length; t++) {
	    var o = r[t];
	    o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o);
	  }
	}
	function _createClass(e, r, t) {
	  return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", {
	    writable: !1
	  }), e;
	}
	function _createForOfIteratorHelper(r, e) {
	  var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	  if (!t) {
	    if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) {
	      t && (r = t);
	      var n = 0,
	        F = function () {};
	      return {
	        s: F,
	        n: function () {
	          return n >= r.length ? {
	            done: !0
	          } : {
	            done: !1,
	            value: r[n++]
	          };
	        },
	        e: function (r) {
	          throw r;
	        },
	        f: F
	      };
	    }
	    throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
	  }
	  var o,
	    a = !0,
	    u = !1;
	  return {
	    s: function () {
	      t = t.call(r);
	    },
	    n: function () {
	      var r = t.next();
	      return a = r.done, r;
	    },
	    e: function (r) {
	      u = !0, o = r;
	    },
	    f: function () {
	      try {
	        a || null == t.return || t.return();
	      } finally {
	        if (u) throw o;
	      }
	    }
	  };
	}
	function _defineProperty(e, r, t) {
	  return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
	    value: t,
	    enumerable: !0,
	    configurable: !0,
	    writable: !0
	  }) : e[r] = t, e;
	}
	function _iterableToArray(r) {
	  if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r);
	}
	function _iterableToArrayLimit(r, l) {
	  var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
	  if (null != t) {
	    var e,
	      n,
	      i,
	      u,
	      a = [],
	      f = !0,
	      o = !1;
	    try {
	      if (i = (t = t.call(r)).next, 0 === l) {
	        if (Object(t) !== t) return;
	        f = !1;
	      } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0);
	    } catch (r) {
	      o = !0, n = r;
	    } finally {
	      try {
	        if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return;
	      } finally {
	        if (o) throw n;
	      }
	    }
	    return a;
	  }
	}
	function _nonIterableRest() {
	  throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
	}
	function _nonIterableSpread() {
	  throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
	}
	function ownKeys(e, r) {
	  var t = Object.keys(e);
	  if (Object.getOwnPropertySymbols) {
	    var o = Object.getOwnPropertySymbols(e);
	    r && (o = o.filter(function (r) {
	      return Object.getOwnPropertyDescriptor(e, r).enumerable;
	    })), t.push.apply(t, o);
	  }
	  return t;
	}
	function _objectSpread2(e) {
	  for (var r = 1; r < arguments.length; r++) {
	    var t = null != arguments[r] ? arguments[r] : {};
	    r % 2 ? ownKeys(Object(t), !0).forEach(function (r) {
	      _defineProperty(e, r, t[r]);
	    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) {
	      Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r));
	    });
	  }
	  return e;
	}
	function _slicedToArray(r, e) {
	  return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest();
	}
	function _toConsumableArray(r) {
	  return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread();
	}
	function _toPrimitive(t, r) {
	  if ("object" != typeof t || !t) return t;
	  var e = t[Symbol.toPrimitive];
	  if (void 0 !== e) {
	    var i = e.call(t, r || "default");
	    if ("object" != typeof i) return i;
	    throw new TypeError("@@toPrimitive must return a primitive value.");
	  }
	  return ("string" === r ? String : Number)(t);
	}
	function _toPropertyKey(t) {
	  var i = _toPrimitive(t, "string");
	  return "symbol" == typeof i ? i : i + "";
	}
	function _typeof(o) {
	  "@babel/helpers - typeof";

	  return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) {
	    return typeof o;
	  } : function (o) {
	    return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
	  }, _typeof(o);
	}
	function _unsupportedIterableToArray(r, a) {
	  if (r) {
	    if ("string" == typeof r) return _arrayLikeToArray(r, a);
	    var t = {}.toString.call(r).slice(8, -1);
	    return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0;
	  }
	}

	var noop = function noop() {};
	var _WINDOW = {};
	var _DOCUMENT = {};
	var _MUTATION_OBSERVER = null;
	var _PERFORMANCE = {
	  mark: noop,
	  measure: noop
	};
	try {
	  if (typeof window !== 'undefined') _WINDOW = window;
	  if (typeof document !== 'undefined') _DOCUMENT = document;
	  if (typeof MutationObserver !== 'undefined') _MUTATION_OBSERVER = MutationObserver;
	  if (typeof performance !== 'undefined') _PERFORMANCE = performance;
	} catch (e) {} // eslint-disable-line no-empty

	var _ref = _WINDOW.navigator || {},
	  _ref$userAgent = _ref.userAgent,
	  userAgent = _ref$userAgent === void 0 ? '' : _ref$userAgent;
	var WINDOW = _WINDOW;
	var DOCUMENT = _DOCUMENT;
	var MUTATION_OBSERVER = _MUTATION_OBSERVER;
	var PERFORMANCE = _PERFORMANCE;
	!!WINDOW.document;
	var IS_DOM = !!DOCUMENT.documentElement && !!DOCUMENT.head && typeof DOCUMENT.addEventListener === 'function' && typeof DOCUMENT.createElement === 'function';
	var IS_IE = ~userAgent.indexOf('MSIE') || ~userAgent.indexOf('Trident/');

	var _dt;
	var E = /fa(k|kd|s|r|l|t|d|dr|dl|dt|b|slr|slpr|wsb|tl|ns|nds|es|jr|jfr|jdr|usb|ufsb|udsb|cr|ss|sr|sl|st|sds|sdr|sdl|sdt)?[\-\ ]/,
	  _ = /Font ?Awesome ?([567 ]*)(Solid|Regular|Light|Thin|Duotone|Brands|Free|Pro|Sharp Duotone|Sharp|Kit|Notdog Duo|Notdog|Chisel|Etch|Thumbprint|Jelly Fill|Jelly Duo|Jelly|Utility|Utility Fill|Utility Duo|Slab Press|Slab|Whiteboard)?.*/i;
	var q = {
	    classic: {
	      fa: "solid",
	      fas: "solid",
	      "fa-solid": "solid",
	      far: "regular",
	      "fa-regular": "regular",
	      fal: "light",
	      "fa-light": "light",
	      fat: "thin",
	      "fa-thin": "thin",
	      fab: "brands",
	      "fa-brands": "brands"
	    },
	    duotone: {
	      fa: "solid",
	      fad: "solid",
	      "fa-solid": "solid",
	      "fa-duotone": "solid",
	      fadr: "regular",
	      "fa-regular": "regular",
	      fadl: "light",
	      "fa-light": "light",
	      fadt: "thin",
	      "fa-thin": "thin"
	    },
	    sharp: {
	      fa: "solid",
	      fass: "solid",
	      "fa-solid": "solid",
	      fasr: "regular",
	      "fa-regular": "regular",
	      fasl: "light",
	      "fa-light": "light",
	      fast: "thin",
	      "fa-thin": "thin"
	    },
	    "sharp-duotone": {
	      fa: "solid",
	      fasds: "solid",
	      "fa-solid": "solid",
	      fasdr: "regular",
	      "fa-regular": "regular",
	      fasdl: "light",
	      "fa-light": "light",
	      fasdt: "thin",
	      "fa-thin": "thin"
	    },
	    slab: {
	      "fa-regular": "regular",
	      faslr: "regular"
	    },
	    "slab-press": {
	      "fa-regular": "regular",
	      faslpr: "regular"
	    },
	    thumbprint: {
	      "fa-light": "light",
	      fatl: "light"
	    },
	    whiteboard: {
	      "fa-semibold": "semibold",
	      fawsb: "semibold"
	    },
	    notdog: {
	      "fa-solid": "solid",
	      fans: "solid"
	    },
	    "notdog-duo": {
	      "fa-solid": "solid",
	      fands: "solid"
	    },
	    etch: {
	      "fa-solid": "solid",
	      faes: "solid"
	    },
	    jelly: {
	      "fa-regular": "regular",
	      fajr: "regular"
	    },
	    "jelly-fill": {
	      "fa-regular": "regular",
	      fajfr: "regular"
	    },
	    "jelly-duo": {
	      "fa-regular": "regular",
	      fajdr: "regular"
	    },
	    chisel: {
	      "fa-regular": "regular",
	      facr: "regular"
	    },
	    utility: {
	      "fa-semibold": "semibold",
	      fausb: "semibold"
	    },
	    "utility-duo": {
	      "fa-semibold": "semibold",
	      faudsb: "semibold"
	    },
	    "utility-fill": {
	      "fa-semibold": "semibold",
	      faufsb: "semibold"
	    }
	  },
	  H = {
	    GROUP: "duotone-group",
	    SWAP_OPACITY: "swap-opacity",
	    PRIMARY: "primary",
	    SECONDARY: "secondary"
	  },
	  Q = ["fa-classic", "fa-duotone", "fa-sharp", "fa-sharp-duotone", "fa-thumbprint", "fa-whiteboard", "fa-notdog", "fa-notdog-duo", "fa-chisel", "fa-etch", "fa-jelly", "fa-jelly-fill", "fa-jelly-duo", "fa-slab", "fa-slab-press", "fa-utility", "fa-utility-duo", "fa-utility-fill"];
	var i = "classic",
	  t = "duotone",
	  d = "sharp",
	  l = "sharp-duotone",
	  f = "chisel",
	  n = "etch",
	  h = "jelly",
	  o = "jelly-duo",
	  u = "jelly-fill",
	  g = "notdog",
	  s = "notdog-duo",
	  y = "slab",
	  m = "slab-press",
	  e = "thumbprint",
	  p = "utility",
	  a = "utility-duo",
	  w = "utility-fill",
	  x = "whiteboard",
	  b = "Classic",
	  c = "Duotone",
	  I = "Sharp",
	  F = "Sharp Duotone",
	  v = "Chisel",
	  S = "Etch",
	  A = "Jelly",
	  P = "Jelly Duo",
	  j = "Jelly Fill",
	  B = "Notdog",
	  N = "Notdog Duo",
	  k = "Slab",
	  D = "Slab Press",
	  T = "Thumbprint",
	  C = "Utility",
	  W = "Utility Duo",
	  K = "Utility Fill",
	  R = "Whiteboard",
	  rt = [i, t, d, l, f, n, h, o, u, g, s, y, m, e, p, a, w, x];
	  (_dt = {}, _defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_dt, i, b), t, c), d, I), l, F), f, v), n, S), h, A), o, P), u, j), g, B), _defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_dt, s, N), y, k), m, D), e, T), p, C), a, W), w, K), x, R));
	var gt = {
	    classic: {
	      900: "fas",
	      400: "far",
	      normal: "far",
	      300: "fal",
	      100: "fat"
	    },
	    duotone: {
	      900: "fad",
	      400: "fadr",
	      300: "fadl",
	      100: "fadt"
	    },
	    sharp: {
	      900: "fass",
	      400: "fasr",
	      300: "fasl",
	      100: "fast"
	    },
	    "sharp-duotone": {
	      900: "fasds",
	      400: "fasdr",
	      300: "fasdl",
	      100: "fasdt"
	    },
	    slab: {
	      400: "faslr"
	    },
	    "slab-press": {
	      400: "faslpr"
	    },
	    whiteboard: {
	      600: "fawsb"
	    },
	    thumbprint: {
	      300: "fatl"
	    },
	    notdog: {
	      900: "fans"
	    },
	    "notdog-duo": {
	      900: "fands"
	    },
	    etch: {
	      900: "faes"
	    },
	    chisel: {
	      400: "facr"
	    },
	    jelly: {
	      400: "fajr"
	    },
	    "jelly-fill": {
	      400: "fajfr"
	    },
	    "jelly-duo": {
	      400: "fajdr"
	    },
	    utility: {
	      600: "fausb"
	    },
	    "utility-duo": {
	      600: "faudsb"
	    },
	    "utility-fill": {
	      600: "faufsb"
	    }
	  };
	var Ct = {
	    "Font Awesome 7 Free": {
	      900: "fas",
	      400: "far"
	    },
	    "Font Awesome 7 Pro": {
	      900: "fas",
	      400: "far",
	      normal: "far",
	      300: "fal",
	      100: "fat"
	    },
	    "Font Awesome 7 Brands": {
	      400: "fab",
	      normal: "fab"
	    },
	    "Font Awesome 7 Duotone": {
	      900: "fad",
	      400: "fadr",
	      normal: "fadr",
	      300: "fadl",
	      100: "fadt"
	    },
	    "Font Awesome 7 Sharp": {
	      900: "fass",
	      400: "fasr",
	      normal: "fasr",
	      300: "fasl",
	      100: "fast"
	    },
	    "Font Awesome 7 Sharp Duotone": {
	      900: "fasds",
	      400: "fasdr",
	      normal: "fasdr",
	      300: "fasdl",
	      100: "fasdt"
	    },
	    "Font Awesome 7 Jelly": {
	      400: "fajr",
	      normal: "fajr"
	    },
	    "Font Awesome 7 Jelly Fill": {
	      400: "fajfr",
	      normal: "fajfr"
	    },
	    "Font Awesome 7 Jelly Duo": {
	      400: "fajdr",
	      normal: "fajdr"
	    },
	    "Font Awesome 7 Slab": {
	      400: "faslr",
	      normal: "faslr"
	    },
	    "Font Awesome 7 Slab Press": {
	      400: "faslpr",
	      normal: "faslpr"
	    },
	    "Font Awesome 7 Thumbprint": {
	      300: "fatl",
	      normal: "fatl"
	    },
	    "Font Awesome 7 Notdog": {
	      900: "fans",
	      normal: "fans"
	    },
	    "Font Awesome 7 Notdog Duo": {
	      900: "fands",
	      normal: "fands"
	    },
	    "Font Awesome 7 Etch": {
	      900: "faes",
	      normal: "faes"
	    },
	    "Font Awesome 7 Chisel": {
	      400: "facr",
	      normal: "facr"
	    },
	    "Font Awesome 7 Whiteboard": {
	      600: "fawsb",
	      normal: "fawsb"
	    },
	    "Font Awesome 7 Utility": {
	      600: "fausb",
	      normal: "fausb"
	    },
	    "Font Awesome 7 Utility Duo": {
	      600: "faudsb",
	      normal: "faudsb"
	    },
	    "Font Awesome 7 Utility Fill": {
	      600: "faufsb",
	      normal: "faufsb"
	    }
	  };
	var Ut = new Map([["classic", {
	    defaultShortPrefixId: "fas",
	    defaultStyleId: "solid",
	    styleIds: ["solid", "regular", "light", "thin", "brands"],
	    futureStyleIds: [],
	    defaultFontWeight: 900
	  }], ["duotone", {
	    defaultShortPrefixId: "fad",
	    defaultStyleId: "solid",
	    styleIds: ["solid", "regular", "light", "thin"],
	    futureStyleIds: [],
	    defaultFontWeight: 900
	  }], ["sharp", {
	    defaultShortPrefixId: "fass",
	    defaultStyleId: "solid",
	    styleIds: ["solid", "regular", "light", "thin"],
	    futureStyleIds: [],
	    defaultFontWeight: 900
	  }], ["sharp-duotone", {
	    defaultShortPrefixId: "fasds",
	    defaultStyleId: "solid",
	    styleIds: ["solid", "regular", "light", "thin"],
	    futureStyleIds: [],
	    defaultFontWeight: 900
	  }], ["chisel", {
	    defaultShortPrefixId: "facr",
	    defaultStyleId: "regular",
	    styleIds: ["regular"],
	    futureStyleIds: [],
	    defaultFontWeight: 400
	  }], ["etch", {
	    defaultShortPrefixId: "faes",
	    defaultStyleId: "solid",
	    styleIds: ["solid"],
	    futureStyleIds: [],
	    defaultFontWeight: 900
	  }], ["jelly", {
	    defaultShortPrefixId: "fajr",
	    defaultStyleId: "regular",
	    styleIds: ["regular"],
	    futureStyleIds: [],
	    defaultFontWeight: 400
	  }], ["jelly-duo", {
	    defaultShortPrefixId: "fajdr",
	    defaultStyleId: "regular",
	    styleIds: ["regular"],
	    futureStyleIds: [],
	    defaultFontWeight: 400
	  }], ["jelly-fill", {
	    defaultShortPrefixId: "fajfr",
	    defaultStyleId: "regular",
	    styleIds: ["regular"],
	    futureStyleIds: [],
	    defaultFontWeight: 400
	  }], ["notdog", {
	    defaultShortPrefixId: "fans",
	    defaultStyleId: "solid",
	    styleIds: ["solid"],
	    futureStyleIds: [],
	    defaultFontWeight: 900
	  }], ["notdog-duo", {
	    defaultShortPrefixId: "fands",
	    defaultStyleId: "solid",
	    styleIds: ["solid"],
	    futureStyleIds: [],
	    defaultFontWeight: 900
	  }], ["slab", {
	    defaultShortPrefixId: "faslr",
	    defaultStyleId: "regular",
	    styleIds: ["regular"],
	    futureStyleIds: [],
	    defaultFontWeight: 400
	  }], ["slab-press", {
	    defaultShortPrefixId: "faslpr",
	    defaultStyleId: "regular",
	    styleIds: ["regular"],
	    futureStyleIds: [],
	    defaultFontWeight: 400
	  }], ["thumbprint", {
	    defaultShortPrefixId: "fatl",
	    defaultStyleId: "light",
	    styleIds: ["light"],
	    futureStyleIds: [],
	    defaultFontWeight: 300
	  }], ["utility", {
	    defaultShortPrefixId: "fausb",
	    defaultStyleId: "semibold",
	    styleIds: ["semibold"],
	    futureStyleIds: [],
	    defaultFontWeight: 600
	  }], ["utility-duo", {
	    defaultShortPrefixId: "faudsb",
	    defaultStyleId: "semibold",
	    styleIds: ["semibold"],
	    futureStyleIds: [],
	    defaultFontWeight: 600
	  }], ["utility-fill", {
	    defaultShortPrefixId: "faufsb",
	    defaultStyleId: "semibold",
	    styleIds: ["semibold"],
	    futureStyleIds: [],
	    defaultFontWeight: 600
	  }], ["whiteboard", {
	    defaultShortPrefixId: "fawsb",
	    defaultStyleId: "semibold",
	    styleIds: ["semibold"],
	    futureStyleIds: [],
	    defaultFontWeight: 600
	  }]]),
	  _t = {
	    chisel: {
	      regular: "facr"
	    },
	    classic: {
	      brands: "fab",
	      light: "fal",
	      regular: "far",
	      solid: "fas",
	      thin: "fat"
	    },
	    duotone: {
	      light: "fadl",
	      regular: "fadr",
	      solid: "fad",
	      thin: "fadt"
	    },
	    etch: {
	      solid: "faes"
	    },
	    jelly: {
	      regular: "fajr"
	    },
	    "jelly-duo": {
	      regular: "fajdr"
	    },
	    "jelly-fill": {
	      regular: "fajfr"
	    },
	    notdog: {
	      solid: "fans"
	    },
	    "notdog-duo": {
	      solid: "fands"
	    },
	    sharp: {
	      light: "fasl",
	      regular: "fasr",
	      solid: "fass",
	      thin: "fast"
	    },
	    "sharp-duotone": {
	      light: "fasdl",
	      regular: "fasdr",
	      solid: "fasds",
	      thin: "fasdt"
	    },
	    slab: {
	      regular: "faslr"
	    },
	    "slab-press": {
	      regular: "faslpr"
	    },
	    thumbprint: {
	      light: "fatl"
	    },
	    utility: {
	      semibold: "fausb"
	    },
	    "utility-duo": {
	      semibold: "faudsb"
	    },
	    "utility-fill": {
	      semibold: "faufsb"
	    },
	    whiteboard: {
	      semibold: "fawsb"
	    }
	  };
	var Yt = ["fak", "fa-kit", "fakd", "fa-kit-duotone"],
	  qt = {
	    kit: {
	      fak: "kit",
	      "fa-kit": "kit"
	    },
	    "kit-duotone": {
	      fakd: "kit-duotone",
	      "fa-kit-duotone": "kit-duotone"
	    }
	  },
	  Ht = ["kit"];
	var L = "kit",
	  r = "kit-duotone",
	  U = "Kit",
	  J = "Kit Duotone";
	  _defineProperty(_defineProperty({}, L, U), r, J);
	var ol = {
	  kit: {
	    "fa-kit": "fak"
	  },
	  "kit-duotone": {
	    "fa-kit-duotone": "fakd"
	  }
	};
	var dl = {
	    "Font Awesome Kit": {
	      400: "fak",
	      normal: "fak"
	    },
	    "Font Awesome Kit Duotone": {
	      400: "fakd",
	      normal: "fakd"
	    }
	  },
	  fl = {
	    kit: {
	      fak: "fa-kit"
	    },
	    "kit-duotone": {
	      fakd: "fa-kit-duotone"
	    }
	  };
	var ul = {
	    kit: {
	      kit: "fak"
	    },
	    "kit-duotone": {
	      "kit-duotone": "fakd"
	    }
	  };

	var _ml;
	var l$1 = {
	    GROUP: "duotone-group",
	    SWAP_OPACITY: "swap-opacity",
	    PRIMARY: "primary",
	    SECONDARY: "secondary"
	  },
	  f$1 = ["fa-classic", "fa-duotone", "fa-sharp", "fa-sharp-duotone", "fa-thumbprint", "fa-whiteboard", "fa-notdog", "fa-notdog-duo", "fa-chisel", "fa-etch", "fa-jelly", "fa-jelly-fill", "fa-jelly-duo", "fa-slab", "fa-slab-press", "fa-utility", "fa-utility-duo", "fa-utility-fill"];
	var n$1 = "classic",
	  o$1 = "duotone",
	  u$1 = "sharp",
	  s$1 = "sharp-duotone",
	  h$1 = "chisel",
	  g$1 = "etch",
	  y$1 = "jelly",
	  e$1 = "jelly-duo",
	  m$1 = "jelly-fill",
	  p$1 = "notdog",
	  a$1 = "notdog-duo",
	  w$1 = "slab",
	  b$1 = "slab-press",
	  r$1 = "thumbprint",
	  c$1 = "utility",
	  i$1 = "utility-duo",
	  x$1 = "utility-fill",
	  I$1 = "whiteboard",
	  F$1 = "Classic",
	  v$1 = "Duotone",
	  S$1 = "Sharp",
	  A$1 = "Sharp Duotone",
	  P$1 = "Chisel",
	  j$1 = "Etch",
	  B$1 = "Jelly",
	  N$1 = "Jelly Duo",
	  k$1 = "Jelly Fill",
	  D$1 = "Notdog",
	  C$1 = "Notdog Duo",
	  T$1 = "Slab",
	  L$1 = "Slab Press",
	  W$1 = "Thumbprint",
	  R$1 = "Utility",
	  K$1 = "Utility Duo",
	  U$1 = "Utility Fill",
	  J$1 = "Whiteboard";
	  (_ml = {}, _defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_ml, n$1, F$1), o$1, v$1), u$1, S$1), s$1, A$1), h$1, P$1), g$1, j$1), y$1, B$1), e$1, N$1), m$1, k$1), p$1, D$1), _defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_ml, a$1, C$1), w$1, T$1), b$1, L$1), r$1, W$1), c$1, R$1), i$1, K$1), x$1, U$1), I$1, J$1));
	var E$1 = "kit",
	  d$1 = "kit-duotone",
	  _$1 = "Kit",
	  M$1 = "Kit Duotone";
	  _defineProperty(_defineProperty({}, E$1, _$1), d$1, M$1);
	var $t$1 = {
	    classic: {
	      "fa-brands": "fab",
	      "fa-duotone": "fad",
	      "fa-light": "fal",
	      "fa-regular": "far",
	      "fa-solid": "fas",
	      "fa-thin": "fat"
	    },
	    duotone: {
	      "fa-regular": "fadr",
	      "fa-light": "fadl",
	      "fa-thin": "fadt"
	    },
	    sharp: {
	      "fa-solid": "fass",
	      "fa-regular": "fasr",
	      "fa-light": "fasl",
	      "fa-thin": "fast"
	    },
	    "sharp-duotone": {
	      "fa-solid": "fasds",
	      "fa-regular": "fasdr",
	      "fa-light": "fasdl",
	      "fa-thin": "fasdt"
	    },
	    slab: {
	      "fa-regular": "faslr"
	    },
	    "slab-press": {
	      "fa-regular": "faslpr"
	    },
	    whiteboard: {
	      "fa-semibold": "fawsb"
	    },
	    thumbprint: {
	      "fa-light": "fatl"
	    },
	    notdog: {
	      "fa-solid": "fans"
	    },
	    "notdog-duo": {
	      "fa-solid": "fands"
	    },
	    etch: {
	      "fa-solid": "faes"
	    },
	    jelly: {
	      "fa-regular": "fajr"
	    },
	    "jelly-fill": {
	      "fa-regular": "fajfr"
	    },
	    "jelly-duo": {
	      "fa-regular": "fajdr"
	    },
	    chisel: {
	      "fa-regular": "facr"
	    },
	    utility: {
	      "fa-semibold": "fausb"
	    },
	    "utility-duo": {
	      "fa-semibold": "faudsb"
	    },
	    "utility-fill": {
	      "fa-semibold": "faufsb"
	    }
	  },
	  z = {
	    classic: ["fas", "far", "fal", "fat", "fad"],
	    duotone: ["fadr", "fadl", "fadt"],
	    sharp: ["fass", "fasr", "fasl", "fast"],
	    "sharp-duotone": ["fasds", "fasdr", "fasdl", "fasdt"],
	    slab: ["faslr"],
	    "slab-press": ["faslpr"],
	    whiteboard: ["fawsb"],
	    thumbprint: ["fatl"],
	    notdog: ["fans"],
	    "notdog-duo": ["fands"],
	    etch: ["faes"],
	    jelly: ["fajr"],
	    "jelly-fill": ["fajfr"],
	    "jelly-duo": ["fajdr"],
	    chisel: ["facr"],
	    utility: ["fausb"],
	    "utility-duo": ["faudsb"],
	    "utility-fill": ["faufsb"]
	  },
	  Ht$1 = {
	    classic: {
	      fab: "fa-brands",
	      fad: "fa-duotone",
	      fal: "fa-light",
	      far: "fa-regular",
	      fas: "fa-solid",
	      fat: "fa-thin"
	    },
	    duotone: {
	      fadr: "fa-regular",
	      fadl: "fa-light",
	      fadt: "fa-thin"
	    },
	    sharp: {
	      fass: "fa-solid",
	      fasr: "fa-regular",
	      fasl: "fa-light",
	      fast: "fa-thin"
	    },
	    "sharp-duotone": {
	      fasds: "fa-solid",
	      fasdr: "fa-regular",
	      fasdl: "fa-light",
	      fasdt: "fa-thin"
	    },
	    slab: {
	      faslr: "fa-regular"
	    },
	    "slab-press": {
	      faslpr: "fa-regular"
	    },
	    whiteboard: {
	      fawsb: "fa-semibold"
	    },
	    thumbprint: {
	      fatl: "fa-light"
	    },
	    notdog: {
	      fans: "fa-solid"
	    },
	    "notdog-duo": {
	      fands: "fa-solid"
	    },
	    etch: {
	      faes: "fa-solid"
	    },
	    jelly: {
	      fajr: "fa-regular"
	    },
	    "jelly-fill": {
	      fajfr: "fa-regular"
	    },
	    "jelly-duo": {
	      fajdr: "fa-regular"
	    },
	    chisel: {
	      facr: "fa-regular"
	    },
	    utility: {
	      fausb: "fa-semibold"
	    },
	    "utility-duo": {
	      faudsb: "fa-semibold"
	    },
	    "utility-fill": {
	      faufsb: "fa-semibold"
	    }
	  },
	  Y$1 = ["fa-solid", "fa-regular", "fa-light", "fa-thin", "fa-duotone", "fa-brands", "fa-semibold"],
	  Zt$1 = ["fa", "fas", "far", "fal", "fat", "fad", "fadr", "fadl", "fadt", "fab", "fass", "fasr", "fasl", "fast", "fasds", "fasdr", "fasdl", "fasdt", "faslr", "faslpr", "fawsb", "fatl", "fans", "fands", "faes", "fajr", "fajfr", "fajdr", "facr", "fausb", "faudsb", "faufsb"].concat(f$1, Y$1),
	  G$1 = ["solid", "regular", "light", "thin", "duotone", "brands", "semibold"],
	  O$1 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
	  V$1 = O$1.concat([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]),
	  $$1 = ["aw", "fw", "pull-left", "pull-right"],
	  to = [].concat(_toConsumableArray(Object.keys(z)), G$1, $$1, ["2xs", "xs", "sm", "lg", "xl", "2xl", "beat", "border", "fade", "beat-fade", "bounce", "flip-both", "flip-horizontal", "flip-vertical", "flip", "inverse", "layers", "layers-bottom-left", "layers-bottom-right", "layers-counter", "layers-text", "layers-top-left", "layers-top-right", "li", "pull-end", "pull-start", "pulse", "rotate-180", "rotate-270", "rotate-90", "rotate-by", "shake", "spin-pulse", "spin-reverse", "spin", "stack-1x", "stack-2x", "stack", "ul", "width-auto", "width-fixed", l$1.GROUP, l$1.SWAP_OPACITY, l$1.PRIMARY, l$1.SECONDARY]).concat(O$1.map(function (t) {
	    return "".concat(t, "x");
	  })).concat(V$1.map(function (t) {
	    return "w-".concat(t);
	  }));
	var ro = {
	    "Font Awesome 5 Free": {
	      900: "fas",
	      400: "far"
	    },
	    "Font Awesome 5 Pro": {
	      900: "fas",
	      400: "far",
	      normal: "far",
	      300: "fal"
	    },
	    "Font Awesome 5 Brands": {
	      400: "fab",
	      normal: "fab"
	    },
	    "Font Awesome 5 Duotone": {
	      900: "fad"
	    }
	  };

	var NAMESPACE_IDENTIFIER = '___FONT_AWESOME___';
	var UNITS_IN_GRID = 16;
	var DEFAULT_CSS_PREFIX = 'fa';
	var DEFAULT_REPLACEMENT_CLASS = 'svg-inline--fa';
	var DATA_FA_I2SVG = 'data-fa-i2svg';
	var DATA_FA_PSEUDO_ELEMENT = 'data-fa-pseudo-element';
	var DATA_FA_PSEUDO_ELEMENT_PENDING = 'data-fa-pseudo-element-pending';
	var DATA_PREFIX = 'data-prefix';
	var DATA_ICON = 'data-icon';
	var HTML_CLASS_I2SVG_BASE_CLASS = 'fontawesome-i2svg';
	var MUTATION_APPROACH_ASYNC = 'async';
	var TAGNAMES_TO_SKIP_FOR_PSEUDOELEMENTS = ['HTML', 'HEAD', 'STYLE', 'SCRIPT'];
	var PSEUDO_ELEMENTS = ['::before', '::after', ':before', ':after'];
	var PRODUCTION$1 = function () {
	  try {
	    return process.env.NODE_ENV === 'production';
	  } catch (e$$1) {
	    return false;
	  }
	}();
	function familyProxy(obj) {
	  // Defaults to the classic family if family is not available
	  return new Proxy(obj, {
	    get: function get(target, prop) {
	      return prop in target ? target[prop] : target[i];
	    }
	  });
	}
	var _PREFIX_TO_STYLE = _objectSpread2({}, q);

	// We changed FACSSClassesToStyleId in the icons repo to be canonical and as such, "classic" family does not have any
	// duotone styles.  But we do still need duotone in _PREFIX_TO_STYLE below, so we are manually adding
	// {'fa-duotone': 'duotone'}
	_PREFIX_TO_STYLE[i] = _objectSpread2(_objectSpread2(_objectSpread2(_objectSpread2({}, {
	  'fa-duotone': 'duotone'
	}), q[i]), qt['kit']), qt['kit-duotone']);
	var PREFIX_TO_STYLE = familyProxy(_PREFIX_TO_STYLE);
	var _STYLE_TO_PREFIX = _objectSpread2({}, _t);

	// We changed FAStyleIdToShortPrefixId in the icons repo to be canonical and as such, "classic" family does not have any
	// duotone styles.  But we do still need duotone in _STYLE_TO_PREFIX below, so we are manually adding {duotone: 'fad'}
	_STYLE_TO_PREFIX[i] = _objectSpread2(_objectSpread2(_objectSpread2(_objectSpread2({}, {
	  duotone: 'fad'
	}), _STYLE_TO_PREFIX[i]), ul['kit']), ul['kit-duotone']);
	var STYLE_TO_PREFIX = familyProxy(_STYLE_TO_PREFIX);
	var _PREFIX_TO_LONG_STYLE = _objectSpread2({}, Ht$1);
	_PREFIX_TO_LONG_STYLE[i] = _objectSpread2(_objectSpread2({}, _PREFIX_TO_LONG_STYLE[i]), fl['kit']);
	var PREFIX_TO_LONG_STYLE = familyProxy(_PREFIX_TO_LONG_STYLE);
	var _LONG_STYLE_TO_PREFIX = _objectSpread2({}, $t$1);
	_LONG_STYLE_TO_PREFIX[i] = _objectSpread2(_objectSpread2({}, _LONG_STYLE_TO_PREFIX[i]), ol['kit']);
	familyProxy(_LONG_STYLE_TO_PREFIX);
	var ICON_SELECTION_SYNTAX_PATTERN = E;
	var LAYERS_TEXT_CLASSNAME = 'fa-layers-text';
	var FONT_FAMILY_PATTERN = _;
	var _FONT_WEIGHT_TO_PREFIX = _objectSpread2({}, gt);
	familyProxy(_FONT_WEIGHT_TO_PREFIX);
	var ATTRIBUTES_WATCHED_FOR_MUTATION = ['class', 'data-prefix', 'data-icon', 'data-fa-transform', 'data-fa-mask'];
	var DUOTONE_CLASSES = H;
	var RESERVED_CLASSES = [].concat(_toConsumableArray(Ht), _toConsumableArray(to));

	var initial = WINDOW.FontAwesomeConfig || {};
	function getAttrConfig(attr) {
	  var element = DOCUMENT.querySelector('script[' + attr + ']');
	  if (element) {
	    return element.getAttribute(attr);
	  }
	}
	function coerce(val) {
	  // Getting an empty string will occur if the attribute is set on the HTML tag but without a value
	  // We'll assume that this is an indication that it should be toggled to true
	  if (val === '') return true;
	  if (val === 'false') return false;
	  if (val === 'true') return true;
	  return val;
	}
	if (DOCUMENT && typeof DOCUMENT.querySelector === 'function') {
	  var attrs = [['data-family-prefix', 'familyPrefix'], ['data-css-prefix', 'cssPrefix'], ['data-family-default', 'familyDefault'], ['data-style-default', 'styleDefault'], ['data-replacement-class', 'replacementClass'], ['data-auto-replace-svg', 'autoReplaceSvg'], ['data-auto-add-css', 'autoAddCss'], ['data-search-pseudo-elements', 'searchPseudoElements'], ['data-search-pseudo-elements-warnings', 'searchPseudoElementsWarnings'], ['data-search-pseudo-elements-full-scan', 'searchPseudoElementsFullScan'], ['data-observe-mutations', 'observeMutations'], ['data-mutate-approach', 'mutateApproach'], ['data-keep-original-source', 'keepOriginalSource'], ['data-measure-performance', 'measurePerformance'], ['data-show-missing-icons', 'showMissingIcons']];
	  attrs.forEach(function (_ref) {
	    var _ref2 = _slicedToArray(_ref, 2),
	      attr = _ref2[0],
	      key = _ref2[1];
	    var val = coerce(getAttrConfig(attr));
	    if (val !== undefined && val !== null) {
	      initial[key] = val;
	    }
	  });
	}
	var _default = {
	  styleDefault: 'solid',
	  familyDefault: i,
	  cssPrefix: DEFAULT_CSS_PREFIX,
	  replacementClass: DEFAULT_REPLACEMENT_CLASS,
	  autoReplaceSvg: true,
	  autoAddCss: true,
	  searchPseudoElements: false,
	  searchPseudoElementsWarnings: true,
	  searchPseudoElementsFullScan: false,
	  observeMutations: true,
	  mutateApproach: 'async',
	  keepOriginalSource: true,
	  measurePerformance: false,
	  showMissingIcons: true
	};

	// familyPrefix is deprecated but we must still support it if present
	if (initial.familyPrefix) {
	  initial.cssPrefix = initial.familyPrefix;
	}
	var _config = _objectSpread2(_objectSpread2({}, _default), initial);
	if (!_config.autoReplaceSvg) _config.observeMutations = false;
	var config = {};
	Object.keys(_default).forEach(function (key) {
	  Object.defineProperty(config, key, {
	    enumerable: true,
	    set: function set(val) {
	      _config[key] = val;
	      _onChangeCb.forEach(function (cb) {
	        return cb(config);
	      });
	    },
	    get: function get() {
	      return _config[key];
	    }
	  });
	});

	// familyPrefix is deprecated as of 6.2.0 and should be removed in 7.0.0
	Object.defineProperty(config, 'familyPrefix', {
	  enumerable: true,
	  set: function set(val) {
	    _config.cssPrefix = val;
	    _onChangeCb.forEach(function (cb) {
	      return cb(config);
	    });
	  },
	  get: function get() {
	    return _config.cssPrefix;
	  }
	});
	WINDOW.FontAwesomeConfig = config;
	var _onChangeCb = [];
	function onChange(cb) {
	  _onChangeCb.push(cb);
	  return function () {
	    _onChangeCb.splice(_onChangeCb.indexOf(cb), 1);
	  };
	}

	var d$2 = UNITS_IN_GRID;
	var meaninglessTransform = {
	  size: 16,
	  x: 0,
	  y: 0,
	  rotate: 0,
	  flipX: false,
	  flipY: false
	};
	function insertCss(css) {
	  if (!css || !IS_DOM) {
	    return;
	  }
	  var style = DOCUMENT.createElement('style');
	  style.setAttribute('type', 'text/css');
	  style.innerHTML = css;
	  var headChildren = DOCUMENT.head.childNodes;
	  var beforeChild = null;
	  for (var i = headChildren.length - 1; i > -1; i--) {
	    var child = headChildren[i];
	    var tagName = (child.tagName || '').toUpperCase();
	    if (['STYLE', 'LINK'].indexOf(tagName) > -1) {
	      beforeChild = child;
	    }
	  }
	  DOCUMENT.head.insertBefore(style, beforeChild);
	  return css;
	}
	var idPool = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
	function nextUniqueId() {
	  var size = 12;
	  var id = '';
	  while (size-- > 0) {
	    id += idPool[Math.random() * 62 | 0];
	  }
	  return id;
	}
	function toArray(obj) {
	  var array = [];
	  for (var i = (obj || []).length >>> 0; i--;) {
	    array[i] = obj[i];
	  }
	  return array;
	}
	function classArray(node) {
	  if (node.classList) {
	    return toArray(node.classList);
	  } else {
	    return (node.getAttribute('class') || '').split(' ').filter(function (i) {
	      return i;
	    });
	  }
	}
	function htmlEscape(str) {
	  return "".concat(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	}
	function joinAttributes(attributes) {
	  return Object.keys(attributes || {}).reduce(function (acc, attributeName) {
	    return acc + "".concat(attributeName, "=\"").concat(htmlEscape(attributes[attributeName]), "\" ");
	  }, '').trim();
	}
	function joinStyles(styles) {
	  return Object.keys(styles || {}).reduce(function (acc, styleName) {
	    return acc + "".concat(styleName, ": ").concat(styles[styleName].trim(), ";");
	  }, '');
	}
	function transformIsMeaningful(transform) {
	  return transform.size !== meaninglessTransform.size || transform.x !== meaninglessTransform.x || transform.y !== meaninglessTransform.y || transform.rotate !== meaninglessTransform.rotate || transform.flipX || transform.flipY;
	}
	function transformForSvg(_ref) {
	  var transform = _ref.transform,
	    containerWidth = _ref.containerWidth,
	    iconWidth = _ref.iconWidth;
	  var outer = {
	    transform: "translate(".concat(containerWidth / 2, " 256)")
	  };
	  var innerTranslate = "translate(".concat(transform.x * 32, ", ").concat(transform.y * 32, ") ");
	  var innerScale = "scale(".concat(transform.size / 16 * (transform.flipX ? -1 : 1), ", ").concat(transform.size / 16 * (transform.flipY ? -1 : 1), ") ");
	  var innerRotate = "rotate(".concat(transform.rotate, " 0 0)");
	  var inner = {
	    transform: "".concat(innerTranslate, " ").concat(innerScale, " ").concat(innerRotate)
	  };
	  var path = {
	    transform: "translate(".concat(iconWidth / 2 * -1, " -256)")
	  };
	  return {
	    outer: outer,
	    inner: inner,
	    path: path
	  };
	}
	function transformForCss(_ref2) {
	  var transform = _ref2.transform,
	    _ref2$width = _ref2.width,
	    width = _ref2$width === void 0 ? UNITS_IN_GRID : _ref2$width,
	    _ref2$height = _ref2.height,
	    height = _ref2$height === void 0 ? UNITS_IN_GRID : _ref2$height,
	    _ref2$startCentered = _ref2.startCentered,
	    startCentered = _ref2$startCentered === void 0 ? false : _ref2$startCentered;
	  var val = '';
	  if (startCentered && IS_IE) {
	    val += "translate(".concat(transform.x / d$2 - width / 2, "em, ").concat(transform.y / d$2 - height / 2, "em) ");
	  } else if (startCentered) {
	    val += "translate(calc(-50% + ".concat(transform.x / d$2, "em), calc(-50% + ").concat(transform.y / d$2, "em)) ");
	  } else {
	    val += "translate(".concat(transform.x / d$2, "em, ").concat(transform.y / d$2, "em) ");
	  }
	  val += "scale(".concat(transform.size / d$2 * (transform.flipX ? -1 : 1), ", ").concat(transform.size / d$2 * (transform.flipY ? -1 : 1), ") ");
	  val += "rotate(".concat(transform.rotate, "deg) ");
	  return val;
	}

	var baseStyles = ":root, :host {\n  --fa-font-solid: normal 900 1em/1 \"Font Awesome 7 Free\";\n  --fa-font-regular: normal 400 1em/1 \"Font Awesome 7 Free\";\n  --fa-font-light: normal 300 1em/1 \"Font Awesome 7 Pro\";\n  --fa-font-thin: normal 100 1em/1 \"Font Awesome 7 Pro\";\n  --fa-font-duotone: normal 900 1em/1 \"Font Awesome 7 Duotone\";\n  --fa-font-duotone-regular: normal 400 1em/1 \"Font Awesome 7 Duotone\";\n  --fa-font-duotone-light: normal 300 1em/1 \"Font Awesome 7 Duotone\";\n  --fa-font-duotone-thin: normal 100 1em/1 \"Font Awesome 7 Duotone\";\n  --fa-font-brands: normal 400 1em/1 \"Font Awesome 7 Brands\";\n  --fa-font-sharp-solid: normal 900 1em/1 \"Font Awesome 7 Sharp\";\n  --fa-font-sharp-regular: normal 400 1em/1 \"Font Awesome 7 Sharp\";\n  --fa-font-sharp-light: normal 300 1em/1 \"Font Awesome 7 Sharp\";\n  --fa-font-sharp-thin: normal 100 1em/1 \"Font Awesome 7 Sharp\";\n  --fa-font-sharp-duotone-solid: normal 900 1em/1 \"Font Awesome 7 Sharp Duotone\";\n  --fa-font-sharp-duotone-regular: normal 400 1em/1 \"Font Awesome 7 Sharp Duotone\";\n  --fa-font-sharp-duotone-light: normal 300 1em/1 \"Font Awesome 7 Sharp Duotone\";\n  --fa-font-sharp-duotone-thin: normal 100 1em/1 \"Font Awesome 7 Sharp Duotone\";\n  --fa-font-slab-regular: normal 400 1em/1 \"Font Awesome 7 Slab\";\n  --fa-font-slab-press-regular: normal 400 1em/1 \"Font Awesome 7 Slab Press\";\n  --fa-font-whiteboard-semibold: normal 600 1em/1 \"Font Awesome 7 Whiteboard\";\n  --fa-font-thumbprint-light: normal 300 1em/1 \"Font Awesome 7 Thumbprint\";\n  --fa-font-notdog-solid: normal 900 1em/1 \"Font Awesome 7 Notdog\";\n  --fa-font-notdog-duo-solid: normal 900 1em/1 \"Font Awesome 7 Notdog Duo\";\n  --fa-font-etch-solid: normal 900 1em/1 \"Font Awesome 7 Etch\";\n  --fa-font-jelly-regular: normal 400 1em/1 \"Font Awesome 7 Jelly\";\n  --fa-font-jelly-fill-regular: normal 400 1em/1 \"Font Awesome 7 Jelly Fill\";\n  --fa-font-jelly-duo-regular: normal 400 1em/1 \"Font Awesome 7 Jelly Duo\";\n  --fa-font-chisel-regular: normal 400 1em/1 \"Font Awesome 7 Chisel\";\n  --fa-font-utility-semibold: normal 600 1em/1 \"Font Awesome 7 Utility\";\n  --fa-font-utility-duo-semibold: normal 600 1em/1 \"Font Awesome 7 Utility Duo\";\n  --fa-font-utility-fill-semibold: normal 600 1em/1 \"Font Awesome 7 Utility Fill\";\n}\n\n.svg-inline--fa {\n  box-sizing: content-box;\n  display: var(--fa-display, inline-block);\n  height: 1em;\n  overflow: visible;\n  vertical-align: -0.125em;\n  width: var(--fa-width, 1.25em);\n}\n.svg-inline--fa.fa-2xs {\n  vertical-align: 0.1em;\n}\n.svg-inline--fa.fa-xs {\n  vertical-align: 0em;\n}\n.svg-inline--fa.fa-sm {\n  vertical-align: -0.0714285714em;\n}\n.svg-inline--fa.fa-lg {\n  vertical-align: -0.2em;\n}\n.svg-inline--fa.fa-xl {\n  vertical-align: -0.25em;\n}\n.svg-inline--fa.fa-2xl {\n  vertical-align: -0.3125em;\n}\n.svg-inline--fa.fa-pull-left,\n.svg-inline--fa .fa-pull-start {\n  float: inline-start;\n  margin-inline-end: var(--fa-pull-margin, 0.3em);\n}\n.svg-inline--fa.fa-pull-right,\n.svg-inline--fa .fa-pull-end {\n  float: inline-end;\n  margin-inline-start: var(--fa-pull-margin, 0.3em);\n}\n.svg-inline--fa.fa-li {\n  width: var(--fa-li-width, 2em);\n  inset-inline-start: calc(-1 * var(--fa-li-width, 2em));\n  inset-block-start: 0.25em; /* syncing vertical alignment with Web Font rendering */\n}\n\n.fa-layers-counter, .fa-layers-text {\n  display: inline-block;\n  position: absolute;\n  text-align: center;\n}\n\n.fa-layers {\n  display: inline-block;\n  height: 1em;\n  position: relative;\n  text-align: center;\n  vertical-align: -0.125em;\n  width: var(--fa-width, 1.25em);\n}\n.fa-layers .svg-inline--fa {\n  inset: 0;\n  margin: auto;\n  position: absolute;\n  transform-origin: center center;\n}\n\n.fa-layers-text {\n  left: 50%;\n  top: 50%;\n  transform: translate(-50%, -50%);\n  transform-origin: center center;\n}\n\n.fa-layers-counter {\n  background-color: var(--fa-counter-background-color, #ff253a);\n  border-radius: var(--fa-counter-border-radius, 1em);\n  box-sizing: border-box;\n  color: var(--fa-inverse, #fff);\n  line-height: var(--fa-counter-line-height, 1);\n  max-width: var(--fa-counter-max-width, 5em);\n  min-width: var(--fa-counter-min-width, 1.5em);\n  overflow: hidden;\n  padding: var(--fa-counter-padding, 0.25em 0.5em);\n  right: var(--fa-right, 0);\n  text-overflow: ellipsis;\n  top: var(--fa-top, 0);\n  transform: scale(var(--fa-counter-scale, 0.25));\n  transform-origin: top right;\n}\n\n.fa-layers-bottom-right {\n  bottom: var(--fa-bottom, 0);\n  right: var(--fa-right, 0);\n  top: auto;\n  transform: scale(var(--fa-layers-scale, 0.25));\n  transform-origin: bottom right;\n}\n\n.fa-layers-bottom-left {\n  bottom: var(--fa-bottom, 0);\n  left: var(--fa-left, 0);\n  right: auto;\n  top: auto;\n  transform: scale(var(--fa-layers-scale, 0.25));\n  transform-origin: bottom left;\n}\n\n.fa-layers-top-right {\n  top: var(--fa-top, 0);\n  right: var(--fa-right, 0);\n  transform: scale(var(--fa-layers-scale, 0.25));\n  transform-origin: top right;\n}\n\n.fa-layers-top-left {\n  left: var(--fa-left, 0);\n  right: auto;\n  top: var(--fa-top, 0);\n  transform: scale(var(--fa-layers-scale, 0.25));\n  transform-origin: top left;\n}\n\n.fa-1x {\n  font-size: 1em;\n}\n\n.fa-2x {\n  font-size: 2em;\n}\n\n.fa-3x {\n  font-size: 3em;\n}\n\n.fa-4x {\n  font-size: 4em;\n}\n\n.fa-5x {\n  font-size: 5em;\n}\n\n.fa-6x {\n  font-size: 6em;\n}\n\n.fa-7x {\n  font-size: 7em;\n}\n\n.fa-8x {\n  font-size: 8em;\n}\n\n.fa-9x {\n  font-size: 9em;\n}\n\n.fa-10x {\n  font-size: 10em;\n}\n\n.fa-2xs {\n  font-size: calc(10 / 16 * 1em); /* converts a 10px size into an em-based value that's relative to the scale's 16px base */\n  line-height: calc(1 / 10 * 1em); /* sets the line-height of the icon back to that of it's parent */\n  vertical-align: calc((6 / 10 - 0.375) * 1em); /* vertically centers the icon taking into account the surrounding text's descender */\n}\n\n.fa-xs {\n  font-size: calc(12 / 16 * 1em); /* converts a 12px size into an em-based value that's relative to the scale's 16px base */\n  line-height: calc(1 / 12 * 1em); /* sets the line-height of the icon back to that of it's parent */\n  vertical-align: calc((6 / 12 - 0.375) * 1em); /* vertically centers the icon taking into account the surrounding text's descender */\n}\n\n.fa-sm {\n  font-size: calc(14 / 16 * 1em); /* converts a 14px size into an em-based value that's relative to the scale's 16px base */\n  line-height: calc(1 / 14 * 1em); /* sets the line-height of the icon back to that of it's parent */\n  vertical-align: calc((6 / 14 - 0.375) * 1em); /* vertically centers the icon taking into account the surrounding text's descender */\n}\n\n.fa-lg {\n  font-size: calc(20 / 16 * 1em); /* converts a 20px size into an em-based value that's relative to the scale's 16px base */\n  line-height: calc(1 / 20 * 1em); /* sets the line-height of the icon back to that of it's parent */\n  vertical-align: calc((6 / 20 - 0.375) * 1em); /* vertically centers the icon taking into account the surrounding text's descender */\n}\n\n.fa-xl {\n  font-size: calc(24 / 16 * 1em); /* converts a 24px size into an em-based value that's relative to the scale's 16px base */\n  line-height: calc(1 / 24 * 1em); /* sets the line-height of the icon back to that of it's parent */\n  vertical-align: calc((6 / 24 - 0.375) * 1em); /* vertically centers the icon taking into account the surrounding text's descender */\n}\n\n.fa-2xl {\n  font-size: calc(32 / 16 * 1em); /* converts a 32px size into an em-based value that's relative to the scale's 16px base */\n  line-height: calc(1 / 32 * 1em); /* sets the line-height of the icon back to that of it's parent */\n  vertical-align: calc((6 / 32 - 0.375) * 1em); /* vertically centers the icon taking into account the surrounding text's descender */\n}\n\n.fa-width-auto {\n  --fa-width: auto;\n}\n\n.fa-fw,\n.fa-width-fixed {\n  --fa-width: 1.25em;\n}\n\n.fa-ul {\n  list-style-type: none;\n  margin-inline-start: var(--fa-li-margin, 2.5em);\n  padding-inline-start: 0;\n}\n.fa-ul > li {\n  position: relative;\n}\n\n.fa-li {\n  inset-inline-start: calc(-1 * var(--fa-li-width, 2em));\n  position: absolute;\n  text-align: center;\n  width: var(--fa-li-width, 2em);\n  line-height: inherit;\n}\n\n/* Heads Up: Bordered Icons will not be supported in the future!\n  - This feature will be deprecated in the next major release of Font Awesome (v8)!\n  - You may continue to use it in this version *v7), but it will not be supported in Font Awesome v8.\n*/\n/* Notes:\n* --@{v.$css-prefix}-border-width = 1/16 by default (to render as ~1px based on a 16px default font-size)\n* --@{v.$css-prefix}-border-padding =\n  ** 3/16 for vertical padding (to give ~2px of vertical whitespace around an icon considering it's vertical alignment)\n  ** 4/16 for horizontal padding (to give ~4px of horizontal whitespace around an icon)\n*/\n.fa-border {\n  border-color: var(--fa-border-color, #eee);\n  border-radius: var(--fa-border-radius, 0.1em);\n  border-style: var(--fa-border-style, solid);\n  border-width: var(--fa-border-width, 0.0625em);\n  box-sizing: var(--fa-border-box-sizing, content-box);\n  padding: var(--fa-border-padding, 0.1875em 0.25em);\n}\n\n.fa-pull-left,\n.fa-pull-start {\n  float: inline-start;\n  margin-inline-end: var(--fa-pull-margin, 0.3em);\n}\n\n.fa-pull-right,\n.fa-pull-end {\n  float: inline-end;\n  margin-inline-start: var(--fa-pull-margin, 0.3em);\n}\n\n.fa-beat {\n  animation-name: fa-beat;\n  animation-delay: var(--fa-animation-delay, 0s);\n  animation-direction: var(--fa-animation-direction, normal);\n  animation-duration: var(--fa-animation-duration, 1s);\n  animation-iteration-count: var(--fa-animation-iteration-count, infinite);\n  animation-timing-function: var(--fa-animation-timing, ease-in-out);\n}\n\n.fa-bounce {\n  animation-name: fa-bounce;\n  animation-delay: var(--fa-animation-delay, 0s);\n  animation-direction: var(--fa-animation-direction, normal);\n  animation-duration: var(--fa-animation-duration, 1s);\n  animation-iteration-count: var(--fa-animation-iteration-count, infinite);\n  animation-timing-function: var(--fa-animation-timing, cubic-bezier(0.28, 0.84, 0.42, 1));\n}\n\n.fa-fade {\n  animation-name: fa-fade;\n  animation-delay: var(--fa-animation-delay, 0s);\n  animation-direction: var(--fa-animation-direction, normal);\n  animation-duration: var(--fa-animation-duration, 1s);\n  animation-iteration-count: var(--fa-animation-iteration-count, infinite);\n  animation-timing-function: var(--fa-animation-timing, cubic-bezier(0.4, 0, 0.6, 1));\n}\n\n.fa-beat-fade {\n  animation-name: fa-beat-fade;\n  animation-delay: var(--fa-animation-delay, 0s);\n  animation-direction: var(--fa-animation-direction, normal);\n  animation-duration: var(--fa-animation-duration, 1s);\n  animation-iteration-count: var(--fa-animation-iteration-count, infinite);\n  animation-timing-function: var(--fa-animation-timing, cubic-bezier(0.4, 0, 0.6, 1));\n}\n\n.fa-flip {\n  animation-name: fa-flip;\n  animation-delay: var(--fa-animation-delay, 0s);\n  animation-direction: var(--fa-animation-direction, normal);\n  animation-duration: var(--fa-animation-duration, 1s);\n  animation-iteration-count: var(--fa-animation-iteration-count, infinite);\n  animation-timing-function: var(--fa-animation-timing, ease-in-out);\n}\n\n.fa-shake {\n  animation-name: fa-shake;\n  animation-delay: var(--fa-animation-delay, 0s);\n  animation-direction: var(--fa-animation-direction, normal);\n  animation-duration: var(--fa-animation-duration, 1s);\n  animation-iteration-count: var(--fa-animation-iteration-count, infinite);\n  animation-timing-function: var(--fa-animation-timing, linear);\n}\n\n.fa-spin {\n  animation-name: fa-spin;\n  animation-delay: var(--fa-animation-delay, 0s);\n  animation-direction: var(--fa-animation-direction, normal);\n  animation-duration: var(--fa-animation-duration, 2s);\n  animation-iteration-count: var(--fa-animation-iteration-count, infinite);\n  animation-timing-function: var(--fa-animation-timing, linear);\n}\n\n.fa-spin-reverse {\n  --fa-animation-direction: reverse;\n}\n\n.fa-pulse,\n.fa-spin-pulse {\n  animation-name: fa-spin;\n  animation-direction: var(--fa-animation-direction, normal);\n  animation-duration: var(--fa-animation-duration, 1s);\n  animation-iteration-count: var(--fa-animation-iteration-count, infinite);\n  animation-timing-function: var(--fa-animation-timing, steps(8));\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .fa-beat,\n  .fa-bounce,\n  .fa-fade,\n  .fa-beat-fade,\n  .fa-flip,\n  .fa-pulse,\n  .fa-shake,\n  .fa-spin,\n  .fa-spin-pulse {\n    animation: none !important;\n    transition: none !important;\n  }\n}\n@keyframes fa-beat {\n  0%, 90% {\n    transform: scale(1);\n  }\n  45% {\n    transform: scale(var(--fa-beat-scale, 1.25));\n  }\n}\n@keyframes fa-bounce {\n  0% {\n    transform: scale(1, 1) translateY(0);\n  }\n  10% {\n    transform: scale(var(--fa-bounce-start-scale-x, 1.1), var(--fa-bounce-start-scale-y, 0.9)) translateY(0);\n  }\n  30% {\n    transform: scale(var(--fa-bounce-jump-scale-x, 0.9), var(--fa-bounce-jump-scale-y, 1.1)) translateY(var(--fa-bounce-height, -0.5em));\n  }\n  50% {\n    transform: scale(var(--fa-bounce-land-scale-x, 1.05), var(--fa-bounce-land-scale-y, 0.95)) translateY(0);\n  }\n  57% {\n    transform: scale(1, 1) translateY(var(--fa-bounce-rebound, -0.125em));\n  }\n  64% {\n    transform: scale(1, 1) translateY(0);\n  }\n  100% {\n    transform: scale(1, 1) translateY(0);\n  }\n}\n@keyframes fa-fade {\n  50% {\n    opacity: var(--fa-fade-opacity, 0.4);\n  }\n}\n@keyframes fa-beat-fade {\n  0%, 100% {\n    opacity: var(--fa-beat-fade-opacity, 0.4);\n    transform: scale(1);\n  }\n  50% {\n    opacity: 1;\n    transform: scale(var(--fa-beat-fade-scale, 1.125));\n  }\n}\n@keyframes fa-flip {\n  50% {\n    transform: rotate3d(var(--fa-flip-x, 0), var(--fa-flip-y, 1), var(--fa-flip-z, 0), var(--fa-flip-angle, -180deg));\n  }\n}\n@keyframes fa-shake {\n  0% {\n    transform: rotate(-15deg);\n  }\n  4% {\n    transform: rotate(15deg);\n  }\n  8%, 24% {\n    transform: rotate(-18deg);\n  }\n  12%, 28% {\n    transform: rotate(18deg);\n  }\n  16% {\n    transform: rotate(-22deg);\n  }\n  20% {\n    transform: rotate(22deg);\n  }\n  32% {\n    transform: rotate(-12deg);\n  }\n  36% {\n    transform: rotate(12deg);\n  }\n  40%, 100% {\n    transform: rotate(0deg);\n  }\n}\n@keyframes fa-spin {\n  0% {\n    transform: rotate(0deg);\n  }\n  100% {\n    transform: rotate(360deg);\n  }\n}\n.fa-rotate-90 {\n  transform: rotate(90deg);\n}\n\n.fa-rotate-180 {\n  transform: rotate(180deg);\n}\n\n.fa-rotate-270 {\n  transform: rotate(270deg);\n}\n\n.fa-flip-horizontal {\n  transform: scale(-1, 1);\n}\n\n.fa-flip-vertical {\n  transform: scale(1, -1);\n}\n\n.fa-flip-both,\n.fa-flip-horizontal.fa-flip-vertical {\n  transform: scale(-1, -1);\n}\n\n.fa-rotate-by {\n  transform: rotate(var(--fa-rotate-angle, 0));\n}\n\n.svg-inline--fa .fa-primary {\n  fill: var(--fa-primary-color, currentColor);\n  opacity: var(--fa-primary-opacity, 1);\n}\n\n.svg-inline--fa .fa-secondary {\n  fill: var(--fa-secondary-color, currentColor);\n  opacity: var(--fa-secondary-opacity, 0.4);\n}\n\n.svg-inline--fa.fa-swap-opacity .fa-primary {\n  opacity: var(--fa-secondary-opacity, 0.4);\n}\n\n.svg-inline--fa.fa-swap-opacity .fa-secondary {\n  opacity: var(--fa-primary-opacity, 1);\n}\n\n.svg-inline--fa mask .fa-primary,\n.svg-inline--fa mask .fa-secondary {\n  fill: black;\n}\n\n.svg-inline--fa.fa-inverse {\n  fill: var(--fa-inverse, #fff);\n}\n\n.fa-stack {\n  display: inline-block;\n  height: 2em;\n  line-height: 2em;\n  position: relative;\n  vertical-align: middle;\n  width: 2.5em;\n}\n\n.fa-inverse {\n  color: var(--fa-inverse, #fff);\n}\n\n.svg-inline--fa.fa-stack-1x {\n  --fa-width: 1.25em;\n  height: 1em;\n  width: var(--fa-width);\n}\n.svg-inline--fa.fa-stack-2x {\n  --fa-width: 2.5em;\n  height: 2em;\n  width: var(--fa-width);\n}\n\n.fa-stack-1x,\n.fa-stack-2x {\n  inset: 0;\n  margin: auto;\n  position: absolute;\n  z-index: var(--fa-stack-z-index, auto);\n}";

	function css() {
	  var dcp = DEFAULT_CSS_PREFIX;
	  var drc = DEFAULT_REPLACEMENT_CLASS;
	  var fp = config.cssPrefix;
	  var rc = config.replacementClass;
	  var s = baseStyles;
	  if (fp !== dcp || rc !== drc) {
	    var dPatt = new RegExp("\\.".concat(dcp, "\\-"), 'g');
	    var customPropPatt = new RegExp("\\--".concat(dcp, "\\-"), 'g');
	    var rPatt = new RegExp("\\.".concat(drc), 'g');
	    s = s.replace(dPatt, ".".concat(fp, "-")).replace(customPropPatt, "--".concat(fp, "-")).replace(rPatt, ".".concat(rc));
	  }
	  return s;
	}
	var _cssInserted = false;
	function ensureCss() {
	  if (config.autoAddCss && !_cssInserted) {
	    insertCss(css());
	    _cssInserted = true;
	  }
	}
	var InjectCSS = {
	  mixout: function mixout() {
	    return {
	      dom: {
	        css: css,
	        insertCss: ensureCss
	      }
	    };
	  },
	  hooks: function hooks() {
	    return {
	      beforeDOMElementCreation: function beforeDOMElementCreation() {
	        ensureCss();
	      },
	      beforeI2svg: function beforeI2svg() {
	        ensureCss();
	      }
	    };
	  }
	};

	var w$2 = WINDOW || {};
	if (!w$2[NAMESPACE_IDENTIFIER]) w$2[NAMESPACE_IDENTIFIER] = {};
	if (!w$2[NAMESPACE_IDENTIFIER].styles) w$2[NAMESPACE_IDENTIFIER].styles = {};
	if (!w$2[NAMESPACE_IDENTIFIER].hooks) w$2[NAMESPACE_IDENTIFIER].hooks = {};
	if (!w$2[NAMESPACE_IDENTIFIER].shims) w$2[NAMESPACE_IDENTIFIER].shims = [];
	var namespace = w$2[NAMESPACE_IDENTIFIER];

	var functions = [];
	var _listener = function listener() {
	  DOCUMENT.removeEventListener('DOMContentLoaded', _listener);
	  loaded = 1;
	  functions.map(function (fn) {
	    return fn();
	  });
	};
	var loaded = false;
	if (IS_DOM) {
	  loaded = (DOCUMENT.documentElement.doScroll ? /^loaded|^c/ : /^loaded|^i|^c/).test(DOCUMENT.readyState);
	  if (!loaded) DOCUMENT.addEventListener('DOMContentLoaded', _listener);
	}
	function domready (fn) {
	  if (!IS_DOM) return;
	  loaded ? setTimeout(fn, 0) : functions.push(fn);
	}

	function toHtml(abstractNodes) {
	  var tag = abstractNodes.tag,
	    _abstractNodes$attrib = abstractNodes.attributes,
	    attributes = _abstractNodes$attrib === void 0 ? {} : _abstractNodes$attrib,
	    _abstractNodes$childr = abstractNodes.children,
	    children = _abstractNodes$childr === void 0 ? [] : _abstractNodes$childr;
	  if (typeof abstractNodes === 'string') {
	    return htmlEscape(abstractNodes);
	  } else {
	    return "<".concat(tag, " ").concat(joinAttributes(attributes), ">").concat(children.map(toHtml).join(''), "</").concat(tag, ">");
	  }
	}

	function iconFromMapping(mapping, prefix, iconName) {
	  if (mapping && mapping[prefix] && mapping[prefix][iconName]) {
	    return {
	      prefix: prefix,
	      iconName: iconName,
	      icon: mapping[prefix][iconName]
	    };
	  }
	}

	/**
	 * Internal helper to bind a function known to have 4 arguments
	 * to a given context.
	 */
	var bindInternal4 = function bindInternal4(func, thisContext) {
	  return function (a, b, c, d) {
	    return func.call(thisContext, a, b, c, d);
	  };
	};

	/**
	 * # Reduce
	 *
	 * A fast object `.reduce()` implementation.
	 *
	 * @param  {Object}   subject      The object to reduce over.
	 * @param  {Function} fn           The reducer function.
	 * @param  {mixed}    initialValue The initial value for the reducer, defaults to subject[0].
	 * @param  {Object}   thisContext  The context for the reducer.
	 * @return {mixed}                 The final result.
	 */
	var reduce = function fastReduceObject(subject, fn, initialValue, thisContext) {
	  var keys = Object.keys(subject),
	    length = keys.length,
	    iterator = thisContext !== undefined ? bindInternal4(fn, thisContext) : fn,
	    i,
	    key,
	    result;
	  if (initialValue === undefined) {
	    i = 1;
	    result = subject[keys[0]];
	  } else {
	    i = 0;
	    result = initialValue;
	  }
	  for (; i < length; i++) {
	    key = keys[i];
	    result = iterator(result, subject[key], key, subject);
	  }
	  return result;
	};

	/**
	 * Return hexadecimal string for a unicode character
	 * Returns `null` when more than one character (not bytes!) are passed
	 * For example: 'K' → '7B'
	 */
	function toHex(unicode) {
	  if (_toConsumableArray(unicode).length !== 1) return null;
	  return unicode.codePointAt(0).toString(16);
	}

	function normalizeIcons(icons) {
	  return Object.keys(icons).reduce(function (acc, iconName) {
	    var icon = icons[iconName];
	    var expanded = !!icon.icon;
	    if (expanded) {
	      acc[icon.iconName] = icon.icon;
	    } else {
	      acc[iconName] = icon;
	    }
	    return acc;
	  }, {});
	}
	function defineIcons(prefix, icons) {
	  var params = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};
	  var _params$skipHooks = params.skipHooks,
	    skipHooks = _params$skipHooks === void 0 ? false : _params$skipHooks;
	  var normalized = normalizeIcons(icons);
	  if (typeof namespace.hooks.addPack === 'function' && !skipHooks) {
	    namespace.hooks.addPack(prefix, normalizeIcons(icons));
	  } else {
	    namespace.styles[prefix] = _objectSpread2(_objectSpread2({}, namespace.styles[prefix] || {}), normalized);
	  }

	  /**
	   * Font Awesome 4 used the prefix of `fa` for all icons. With the introduction
	   * of new styles we needed to differentiate between them. Prefix `fa` is now an alias
	   * for `fas` so we'll ease the upgrade process for our users by automatically defining
	   * this as well.
	   */
	  if (prefix === 'fas') {
	    defineIcons('fa', icons);
	  }
	}

	var styles = namespace.styles,
	  shims = namespace.shims;
	var FAMILY_NAMES = Object.keys(PREFIX_TO_LONG_STYLE);
	var PREFIXES_FOR_FAMILY = FAMILY_NAMES.reduce(function (acc, familyId) {
	  acc[familyId] = Object.keys(PREFIX_TO_LONG_STYLE[familyId]);
	  return acc;
	}, {});
	var _defaultUsablePrefix = null;
	var _byUnicode = {};
	var _byLigature = {};
	var _byOldName = {};
	var _byOldUnicode = {};
	var _byAlias = {};
	function isReserved(name) {
	  return ~RESERVED_CLASSES.indexOf(name);
	}
	function getIconName(cssPrefix, cls) {
	  var parts = cls.split('-');
	  var prefix = parts[0];
	  var iconName = parts.slice(1).join('-');
	  if (prefix === cssPrefix && iconName !== '' && !isReserved(iconName)) {
	    return iconName;
	  } else {
	    return null;
	  }
	}
	var build = function build() {
	  var lookup = function lookup(reducer) {
	    return reduce(styles, function (o$$1, style, prefix) {
	      o$$1[prefix] = reduce(style, reducer, {});
	      return o$$1;
	    }, {});
	  };
	  _byUnicode = lookup(function (acc, icon, iconName) {
	    if (icon[3]) {
	      acc[icon[3]] = iconName;
	    }
	    if (icon[2]) {
	      var aliases = icon[2].filter(function (a$$1) {
	        return typeof a$$1 === 'number';
	      });
	      aliases.forEach(function (alias) {
	        acc[alias.toString(16)] = iconName;
	      });
	    }
	    return acc;
	  });
	  _byLigature = lookup(function (acc, icon, iconName) {
	    acc[iconName] = iconName;
	    if (icon[2]) {
	      var aliases = icon[2].filter(function (a$$1) {
	        return typeof a$$1 === 'string';
	      });
	      aliases.forEach(function (alias) {
	        acc[alias] = iconName;
	      });
	    }
	    return acc;
	  });
	  _byAlias = lookup(function (acc, icon, iconName) {
	    var aliases = icon[2];
	    acc[iconName] = iconName;
	    aliases.forEach(function (alias) {
	      acc[alias] = iconName;
	    });
	    return acc;
	  });

	  // If we have a Kit, we can't determine if regular is available since we
	  // could be auto-fetching it. We'll have to assume that it is available.
	  var hasRegular = 'far' in styles || config.autoFetchSvg;
	  var shimLookups = reduce(shims, function (acc, shim) {
	    var maybeNameMaybeUnicode = shim[0];
	    var prefix = shim[1];
	    var iconName = shim[2];
	    if (prefix === 'far' && !hasRegular) {
	      prefix = 'fas';
	    }
	    if (typeof maybeNameMaybeUnicode === 'string') {
	      acc.names[maybeNameMaybeUnicode] = {
	        prefix: prefix,
	        iconName: iconName
	      };
	    }
	    if (typeof maybeNameMaybeUnicode === 'number') {
	      acc.unicodes[maybeNameMaybeUnicode.toString(16)] = {
	        prefix: prefix,
	        iconName: iconName
	      };
	    }
	    return acc;
	  }, {
	    names: {},
	    unicodes: {}
	  });
	  _byOldName = shimLookups.names;
	  _byOldUnicode = shimLookups.unicodes;
	  _defaultUsablePrefix = getCanonicalPrefix(config.styleDefault, {
	    family: config.familyDefault
	  });
	};
	onChange(function (c$$1) {
	  _defaultUsablePrefix = getCanonicalPrefix(c$$1.styleDefault, {
	    family: config.familyDefault
	  });
	});
	build();
	function byUnicode(prefix, unicode) {
	  return (_byUnicode[prefix] || {})[unicode];
	}
	function byLigature(prefix, ligature) {
	  return (_byLigature[prefix] || {})[ligature];
	}
	function byAlias(prefix, alias) {
	  return (_byAlias[prefix] || {})[alias];
	}
	function byOldName(name) {
	  return _byOldName[name] || {
	    prefix: null,
	    iconName: null
	  };
	}
	function byOldUnicode(unicode) {
	  var oldUnicode = _byOldUnicode[unicode];
	  var newUnicode = byUnicode('fas', unicode);
	  return oldUnicode || (newUnicode ? {
	    prefix: 'fas',
	    iconName: newUnicode
	  } : null) || {
	    prefix: null,
	    iconName: null
	  };
	}
	function getDefaultUsablePrefix() {
	  return _defaultUsablePrefix;
	}
	var emptyCanonicalIcon = function emptyCanonicalIcon() {
	  return {
	    prefix: null,
	    iconName: null,
	    rest: []
	  };
	};
	function getFamilyId(values) {
	  var family = i;
	  var famProps = FAMILY_NAMES.reduce(function (acc, familyId) {
	    acc[familyId] = "".concat(config.cssPrefix, "-").concat(familyId);
	    return acc;
	  }, {});
	  rt.forEach(function (familyId) {
	    if (values.includes(famProps[familyId]) || values.some(function (v$$1) {
	      return PREFIXES_FOR_FAMILY[familyId].includes(v$$1);
	    })) {
	      family = familyId;
	    }
	  });
	  return family;
	}
	function getCanonicalPrefix(styleOrPrefix) {
	  var params = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
	  var _params$family = params.family,
	    family = _params$family === void 0 ? i : _params$family;
	  var style = PREFIX_TO_STYLE[family][styleOrPrefix];

	  // handles the exception of passing in only a family of 'duotone' with no style
	  if (family === t && !styleOrPrefix) {
	    return 'fad';
	  }
	  var prefix = STYLE_TO_PREFIX[family][styleOrPrefix] || STYLE_TO_PREFIX[family][style];
	  var defined = styleOrPrefix in namespace.styles ? styleOrPrefix : null;
	  var result = prefix || defined || null;
	  return result;
	}
	function moveNonFaClassesToRest(classNames) {
	  var rest = [];
	  var iconName = null;
	  classNames.forEach(function (cls) {
	    var result = getIconName(config.cssPrefix, cls);
	    if (result) {
	      iconName = result;
	    } else if (cls) {
	      rest.push(cls);
	    }
	  });
	  return {
	    iconName: iconName,
	    rest: rest
	  };
	}
	function sortedUniqueValues(arr) {
	  return arr.sort().filter(function (value, index, arr) {
	    return arr.indexOf(value) === index;
	  });
	}
	var _faCombinedClasses = Zt$1.concat(Yt);
	function getCanonicalIcon(values) {
	  var params = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
	  var _params$skipLookups = params.skipLookups,
	    skipLookups = _params$skipLookups === void 0 ? false : _params$skipLookups;
	  var givenPrefix = null;
	  var faStyleOrFamilyClasses = sortedUniqueValues(values.filter(function (cls) {
	    return _faCombinedClasses.includes(cls);
	  }));
	  var nonStyleOrFamilyClasses = sortedUniqueValues(values.filter(function (cls) {
	    return !_faCombinedClasses.includes(cls);
	  }));
	  var faStyles = faStyleOrFamilyClasses.filter(function (cls) {
	    givenPrefix = cls;
	    return !Q.includes(cls);
	  });
	  var _faStyles = _slicedToArray(faStyles, 1),
	    _faStyles$ = _faStyles[0],
	    styleFromValues = _faStyles$ === void 0 ? null : _faStyles$;
	  var family = getFamilyId(faStyleOrFamilyClasses);
	  var canonical = _objectSpread2(_objectSpread2({}, moveNonFaClassesToRest(nonStyleOrFamilyClasses)), {}, {
	    prefix: getCanonicalPrefix(styleFromValues, {
	      family: family
	    })
	  });
	  return _objectSpread2(_objectSpread2(_objectSpread2({}, canonical), getDefaultCanonicalPrefix({
	    values: values,
	    family: family,
	    styles: styles,
	    config: config,
	    canonical: canonical,
	    givenPrefix: givenPrefix
	  })), applyShimAndAlias(skipLookups, givenPrefix, canonical));
	}
	function applyShimAndAlias(skipLookups, givenPrefix, canonical) {
	  var prefix = canonical.prefix,
	    iconName = canonical.iconName;
	  if (skipLookups || !prefix || !iconName) {
	    return {
	      prefix: prefix,
	      iconName: iconName
	    };
	  }
	  var shim = givenPrefix === 'fa' ? byOldName(iconName) : {};
	  var aliasIconName = byAlias(prefix, iconName);
	  iconName = shim.iconName || aliasIconName || iconName;
	  prefix = shim.prefix || prefix;
	  if (prefix === 'far' && !styles['far'] && styles['fas'] && !config.autoFetchSvg) {
	    // Allow a fallback from the regular style to solid if regular is not available
	    // but only if we aren't auto-fetching SVGs
	    prefix = 'fas';
	  }
	  return {
	    prefix: prefix,
	    iconName: iconName
	  };
	}
	var newCanonicalFamilies = rt.filter(function (familyId) {
	  return familyId !== i || familyId !== t;
	});
	var newCanonicalStyles = Object.keys(Ht$1).filter(function (key) {
	  return key !== i;
	}).map(function (key) {
	  return Object.keys(Ht$1[key]);
	}).flat();
	function getDefaultCanonicalPrefix(prefixOptions) {
	  var values = prefixOptions.values,
	    family = prefixOptions.family,
	    canonical = prefixOptions.canonical,
	    _prefixOptions$givenP = prefixOptions.givenPrefix,
	    givenPrefix = _prefixOptions$givenP === void 0 ? '' : _prefixOptions$givenP,
	    _prefixOptions$styles = prefixOptions.styles,
	    styles = _prefixOptions$styles === void 0 ? {} : _prefixOptions$styles,
	    _prefixOptions$config = prefixOptions.config,
	    config$$1 = _prefixOptions$config === void 0 ? {} : _prefixOptions$config;
	  var isDuotoneFamily = family === t;
	  var valuesHasDuotone = values.includes('fa-duotone') || values.includes('fad');
	  var defaultFamilyIsDuotone = config$$1.familyDefault === 'duotone';
	  var canonicalPrefixIsDuotone = canonical.prefix === 'fad' || canonical.prefix === 'fa-duotone';
	  if (!isDuotoneFamily && (valuesHasDuotone || defaultFamilyIsDuotone || canonicalPrefixIsDuotone)) {
	    canonical.prefix = 'fad';
	  }
	  if (values.includes('fa-brands') || values.includes('fab')) {
	    canonical.prefix = 'fab';
	  }
	  if (!canonical.prefix && newCanonicalFamilies.includes(family)) {
	    var validPrefix = Object.keys(styles).find(function (key) {
	      return newCanonicalStyles.includes(key);
	    });
	    if (validPrefix || config$$1.autoFetchSvg) {
	      var defaultPrefix = Ut.get(family).defaultShortPrefixId;
	      canonical.prefix = defaultPrefix;
	      canonical.iconName = byAlias(canonical.prefix, canonical.iconName) || canonical.iconName;
	    }
	  }
	  if (canonical.prefix === 'fa' || givenPrefix === 'fa') {
	    // The fa prefix is not canonical. So if it has made it through until this point
	    // we will shift it to the correct prefix.
	    canonical.prefix = getDefaultUsablePrefix() || 'fas';
	  }
	  return canonical;
	}

	var Library = /*#__PURE__*/function () {
	  function Library() {
	    _classCallCheck(this, Library);
	    this.definitions = {};
	  }
	  return _createClass(Library, [{
	    key: "add",
	    value: function add() {
	      var _this = this;
	      for (var _len = arguments.length, definitions = new Array(_len), _key = 0; _key < _len; _key++) {
	        definitions[_key] = arguments[_key];
	      }
	      var additions = definitions.reduce(this._pullDefinitions, {});
	      Object.keys(additions).forEach(function (key) {
	        _this.definitions[key] = _objectSpread2(_objectSpread2({}, _this.definitions[key] || {}), additions[key]);
	        defineIcons(key, additions[key]);

	        // To keep support for older Classic styles, also add longer prefixes
	        var longPrefix = PREFIX_TO_LONG_STYLE[i][key];
	        if (longPrefix) defineIcons(longPrefix, additions[key]);
	        build();
	      });
	    }
	  }, {
	    key: "reset",
	    value: function reset() {
	      this.definitions = {};
	    }
	  }, {
	    key: "_pullDefinitions",
	    value: function _pullDefinitions(additions, definition) {
	      var normalized = definition.prefix && definition.iconName && definition.icon ? {
	        0: definition
	      } : definition;
	      Object.keys(normalized).map(function (key) {
	        var _normalized$key = normalized[key],
	          prefix = _normalized$key.prefix,
	          iconName = _normalized$key.iconName,
	          icon = _normalized$key.icon;
	        var aliases = icon[2];
	        if (!additions[prefix]) additions[prefix] = {};
	        if (aliases.length > 0) {
	          aliases.forEach(function (alias) {
	            if (typeof alias === 'string') {
	              additions[prefix][alias] = icon;
	            }
	          });
	        }
	        additions[prefix][iconName] = icon;
	      });
	      return additions;
	    }
	  }]);
	}();

	var _plugins = [];
	var _hooks = {};
	var providers = {};
	var defaultProviderKeys = Object.keys(providers);
	function registerPlugins(nextPlugins, _ref) {
	  var obj = _ref.mixoutsTo;
	  _plugins = nextPlugins;
	  _hooks = {};
	  Object.keys(providers).forEach(function (k) {
	    if (defaultProviderKeys.indexOf(k) === -1) {
	      delete providers[k];
	    }
	  });
	  _plugins.forEach(function (plugin) {
	    var mixout = plugin.mixout ? plugin.mixout() : {};
	    Object.keys(mixout).forEach(function (tk) {
	      if (typeof mixout[tk] === 'function') {
	        obj[tk] = mixout[tk];
	      }
	      if (_typeof(mixout[tk]) === 'object') {
	        Object.keys(mixout[tk]).forEach(function (sk) {
	          if (!obj[tk]) {
	            obj[tk] = {};
	          }
	          obj[tk][sk] = mixout[tk][sk];
	        });
	      }
	    });
	    if (plugin.hooks) {
	      var hooks = plugin.hooks();
	      Object.keys(hooks).forEach(function (hook) {
	        if (!_hooks[hook]) {
	          _hooks[hook] = [];
	        }
	        _hooks[hook].push(hooks[hook]);
	      });
	    }
	    if (plugin.provides) {
	      plugin.provides(providers);
	    }
	  });
	  return obj;
	}
	function chainHooks(hook, accumulator) {
	  for (var _len = arguments.length, args = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) {
	    args[_key - 2] = arguments[_key];
	  }
	  var hookFns = _hooks[hook] || [];
	  hookFns.forEach(function (hookFn) {
	    accumulator = hookFn.apply(null, [accumulator].concat(args));
	  });
	  return accumulator;
	}
	function callHooks(hook) {
	  for (var _len2 = arguments.length, args = new Array(_len2 > 1 ? _len2 - 1 : 0), _key2 = 1; _key2 < _len2; _key2++) {
	    args[_key2 - 1] = arguments[_key2];
	  }
	  var hookFns = _hooks[hook] || [];
	  hookFns.forEach(function (hookFn) {
	    hookFn.apply(null, args);
	  });
	  return undefined;
	}
	function callProvided() {
	  var hook = arguments[0];
	  var args = Array.prototype.slice.call(arguments, 1);
	  return providers[hook] ? providers[hook].apply(null, args) : undefined;
	}

	function findIconDefinition(iconLookup) {
	  if (iconLookup.prefix === 'fa') {
	    iconLookup.prefix = 'fas';
	  }
	  var iconName = iconLookup.iconName;
	  var prefix = iconLookup.prefix || getDefaultUsablePrefix();
	  if (!iconName) return;
	  iconName = byAlias(prefix, iconName) || iconName;
	  return iconFromMapping(library.definitions, prefix, iconName) || iconFromMapping(namespace.styles, prefix, iconName);
	}
	var library = new Library();
	var noAuto = function noAuto() {
	  config.autoReplaceSvg = false;
	  config.observeMutations = false;
	  callHooks('noAuto');
	};
	var dom = {
	  i2svg: function i2svg() {
	    var params = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
	    if (IS_DOM) {
	      callHooks('beforeI2svg', params);
	      callProvided('pseudoElements2svg', params);
	      return callProvided('i2svg', params);
	    } else {
	      return Promise.reject(new Error('Operation requires a DOM of some kind.'));
	    }
	  },
	  watch: function watch() {
	    var params = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
	    var autoReplaceSvgRoot = params.autoReplaceSvgRoot;
	    if (config.autoReplaceSvg === false) {
	      config.autoReplaceSvg = true;
	    }
	    config.observeMutations = true;
	    domready(function () {
	      autoReplace({
	        autoReplaceSvgRoot: autoReplaceSvgRoot
	      });
	      callHooks('watch', params);
	    });
	  }
	};
	var parse = {
	  icon: function icon(_icon) {
	    if (_icon === null) {
	      return null;
	    }
	    if (_typeof(_icon) === 'object' && _icon.prefix && _icon.iconName) {
	      return {
	        prefix: _icon.prefix,
	        iconName: byAlias(_icon.prefix, _icon.iconName) || _icon.iconName
	      };
	    }
	    if (Array.isArray(_icon) && _icon.length === 2) {
	      var iconName = _icon[1].indexOf('fa-') === 0 ? _icon[1].slice(3) : _icon[1];
	      var prefix = getCanonicalPrefix(_icon[0]);
	      return {
	        prefix: prefix,
	        iconName: byAlias(prefix, iconName) || iconName
	      };
	    }
	    if (typeof _icon === 'string' && (_icon.indexOf("".concat(config.cssPrefix, "-")) > -1 || _icon.match(ICON_SELECTION_SYNTAX_PATTERN))) {
	      var canonicalIcon = getCanonicalIcon(_icon.split(' '), {
	        skipLookups: true
	      });
	      return {
	        prefix: canonicalIcon.prefix || getDefaultUsablePrefix(),
	        iconName: byAlias(canonicalIcon.prefix, canonicalIcon.iconName) || canonicalIcon.iconName
	      };
	    }
	    if (typeof _icon === 'string') {
	      var _prefix = getDefaultUsablePrefix();
	      return {
	        prefix: _prefix,
	        iconName: byAlias(_prefix, _icon) || _icon
	      };
	    }
	  }
	};
	var api = {
	  noAuto: noAuto,
	  config: config,
	  dom: dom,
	  parse: parse,
	  library: library,
	  findIconDefinition: findIconDefinition,
	  toHtml: toHtml
	};
	var autoReplace = function autoReplace() {
	  var params = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
	  var _params$autoReplaceSv = params.autoReplaceSvgRoot,
	    autoReplaceSvgRoot = _params$autoReplaceSv === void 0 ? DOCUMENT : _params$autoReplaceSv;
	  if ((Object.keys(namespace.styles).length > 0 || config.autoFetchSvg) && IS_DOM && config.autoReplaceSvg) api.dom.i2svg({
	    node: autoReplaceSvgRoot
	  });
	};

	function domVariants(val, abstractCreator) {
	  Object.defineProperty(val, 'abstract', {
	    get: abstractCreator
	  });
	  Object.defineProperty(val, 'html', {
	    get: function get() {
	      return val.abstract.map(function (a) {
	        return toHtml(a);
	      });
	    }
	  });
	  Object.defineProperty(val, 'node', {
	    get: function get() {
	      if (!IS_DOM) return undefined;
	      var container = DOCUMENT.createElement('div');
	      container.innerHTML = val.html;
	      return container.children;
	    }
	  });
	  return val;
	}

	function asIcon (_ref) {
	  var children = _ref.children,
	    main = _ref.main,
	    mask = _ref.mask,
	    attributes = _ref.attributes,
	    styles = _ref.styles,
	    transform = _ref.transform;
	  if (transformIsMeaningful(transform) && main.found && !mask.found) {
	    var width = main.width,
	      height = main.height;
	    var offset = {
	      x: width / height / 2,
	      y: 0.5
	    };
	    attributes['style'] = joinStyles(_objectSpread2(_objectSpread2({}, styles), {}, {
	      'transform-origin': "".concat(offset.x + transform.x / 16, "em ").concat(offset.y + transform.y / 16, "em")
	    }));
	  }
	  return [{
	    tag: 'svg',
	    attributes: attributes,
	    children: children
	  }];
	}

	function asSymbol (_ref) {
	  var prefix = _ref.prefix,
	    iconName = _ref.iconName,
	    children = _ref.children,
	    attributes = _ref.attributes,
	    symbol = _ref.symbol;
	  var id = symbol === true ? "".concat(prefix, "-").concat(config.cssPrefix, "-").concat(iconName) : symbol;
	  return [{
	    tag: 'svg',
	    attributes: {
	      style: 'display: none;'
	    },
	    children: [{
	      tag: 'symbol',
	      attributes: _objectSpread2(_objectSpread2({}, attributes), {}, {
	        id: id
	      }),
	      children: children
	    }]
	  }];
	}

	// If any of these attributes are present, don't assume the icon is decorative
	function isLabeled(attributes) {
	  var labels = ['aria-label', 'aria-labelledby', 'title', 'role'];
	  return labels.some(function (label) {
	    return label in attributes;
	  });
	}
	function makeInlineSvgAbstract(params) {
	  var _params$icons = params.icons,
	    main = _params$icons.main,
	    mask = _params$icons.mask,
	    prefix = params.prefix,
	    iconName = params.iconName,
	    transform = params.transform,
	    symbol = params.symbol,
	    maskId = params.maskId,
	    extra = params.extra,
	    _params$watchable = params.watchable,
	    watchable = _params$watchable === void 0 ? false : _params$watchable;
	  var _ref = mask.found ? mask : main,
	    width = _ref.width,
	    height = _ref.height;
	  var attrClass = [config.replacementClass, iconName ? "".concat(config.cssPrefix, "-").concat(iconName) : ''].filter(function (c) {
	    return extra.classes.indexOf(c) === -1;
	  }).filter(function (c) {
	    return c !== '' || !!c;
	  }).concat(extra.classes).join(' ');
	  var content = {
	    children: [],
	    attributes: _objectSpread2(_objectSpread2({}, extra.attributes), {}, {
	      'data-prefix': prefix,
	      'data-icon': iconName,
	      'class': attrClass,
	      'role': extra.attributes.role || 'img',
	      'viewBox': "0 0 ".concat(width, " ").concat(height)
	    })
	  };
	  if (!isLabeled(extra.attributes) && !extra.attributes['aria-hidden']) {
	    content.attributes['aria-hidden'] = 'true';
	  }
	  if (watchable) {
	    content.attributes[DATA_FA_I2SVG] = '';
	  }
	  var args = _objectSpread2(_objectSpread2({}, content), {}, {
	    prefix: prefix,
	    iconName: iconName,
	    main: main,
	    mask: mask,
	    maskId: maskId,
	    transform: transform,
	    symbol: symbol,
	    styles: _objectSpread2({}, extra.styles)
	  });
	  var _ref2 = mask.found && main.found ? callProvided('generateAbstractMask', args) || {
	      children: [],
	      attributes: {}
	    } : callProvided('generateAbstractIcon', args) || {
	      children: [],
	      attributes: {}
	    },
	    children = _ref2.children,
	    attributes = _ref2.attributes;
	  args.children = children;
	  args.attributes = attributes;
	  if (symbol) {
	    return asSymbol(args);
	  } else {
	    return asIcon(args);
	  }
	}
	function makeLayersTextAbstract(params) {
	  var content = params.content,
	    width = params.width,
	    height = params.height,
	    transform = params.transform,
	    extra = params.extra,
	    _params$watchable2 = params.watchable,
	    watchable = _params$watchable2 === void 0 ? false : _params$watchable2;
	  var attributes = _objectSpread2(_objectSpread2({}, extra.attributes), {}, {
	    class: extra.classes.join(' ')
	  });
	  if (watchable) {
	    attributes[DATA_FA_I2SVG] = '';
	  }
	  var styles = _objectSpread2({}, extra.styles);
	  if (transformIsMeaningful(transform)) {
	    styles['transform'] = transformForCss({
	      transform: transform,
	      startCentered: true,
	      width: width,
	      height: height
	    });
	    styles['-webkit-transform'] = styles['transform'];
	  }
	  var styleString = joinStyles(styles);
	  if (styleString.length > 0) {
	    attributes['style'] = styleString;
	  }
	  var val = [];
	  val.push({
	    tag: 'span',
	    attributes: attributes,
	    children: [content]
	  });
	  return val;
	}
	function makeLayersCounterAbstract(params) {
	  var content = params.content,
	    extra = params.extra;
	  var attributes = _objectSpread2(_objectSpread2({}, extra.attributes), {}, {
	    class: extra.classes.join(' ')
	  });
	  var styleString = joinStyles(extra.styles);
	  if (styleString.length > 0) {
	    attributes['style'] = styleString;
	  }
	  var val = [];
	  val.push({
	    tag: 'span',
	    attributes: attributes,
	    children: [content]
	  });
	  return val;
	}

	var styles$1 = namespace.styles;
	function asFoundIcon(icon) {
	  var width = icon[0];
	  var height = icon[1];
	  var _icon$slice = icon.slice(4),
	    _icon$slice2 = _slicedToArray(_icon$slice, 1),
	    vectorData = _icon$slice2[0];
	  var element = null;
	  if (Array.isArray(vectorData)) {
	    element = {
	      tag: 'g',
	      attributes: {
	        class: "".concat(config.cssPrefix, "-").concat(DUOTONE_CLASSES.GROUP)
	      },
	      children: [{
	        tag: 'path',
	        attributes: {
	          class: "".concat(config.cssPrefix, "-").concat(DUOTONE_CLASSES.SECONDARY),
	          fill: 'currentColor',
	          d: vectorData[0]
	        }
	      }, {
	        tag: 'path',
	        attributes: {
	          class: "".concat(config.cssPrefix, "-").concat(DUOTONE_CLASSES.PRIMARY),
	          fill: 'currentColor',
	          d: vectorData[1]
	        }
	      }]
	    };
	  } else {
	    element = {
	      tag: 'path',
	      attributes: {
	        fill: 'currentColor',
	        d: vectorData
	      }
	    };
	  }
	  return {
	    found: true,
	    width: width,
	    height: height,
	    icon: element
	  };
	}
	var missingIconResolutionMixin = {
	  found: false,
	  width: 512,
	  height: 512
	};
	function maybeNotifyMissing(iconName, prefix) {
	  if (!PRODUCTION$1 && !config.showMissingIcons && iconName) {
	    console.error("Icon with name \"".concat(iconName, "\" and prefix \"").concat(prefix, "\" is missing."));
	  }
	}
	function findIcon(iconName, prefix) {
	  var givenPrefix = prefix;
	  if (prefix === 'fa' && config.styleDefault !== null) {
	    prefix = getDefaultUsablePrefix();
	  }
	  return new Promise(function (resolve, reject) {
	    if (givenPrefix === 'fa') {
	      var shim = byOldName(iconName) || {};
	      iconName = shim.iconName || iconName;
	      prefix = shim.prefix || prefix;
	    }
	    if (iconName && prefix && styles$1[prefix] && styles$1[prefix][iconName]) {
	      var icon = styles$1[prefix][iconName];
	      return resolve(asFoundIcon(icon));
	    }
	    maybeNotifyMissing(iconName, prefix);
	    resolve(_objectSpread2(_objectSpread2({}, missingIconResolutionMixin), {}, {
	      icon: config.showMissingIcons && iconName ? callProvided('missingIconAbstract') || {} : {}
	    }));
	  });
	}

	var noop$1 = function noop() {};
	var p$2 = config.measurePerformance && PERFORMANCE && PERFORMANCE.mark && PERFORMANCE.measure ? PERFORMANCE : {
	  mark: noop$1,
	  measure: noop$1
	};
	var preamble = "FA \"7.1.0\"";
	var begin = function begin(name) {
	  p$2.mark("".concat(preamble, " ").concat(name, " begins"));
	  return function () {
	    return end(name);
	  };
	};
	var end = function end(name) {
	  p$2.mark("".concat(preamble, " ").concat(name, " ends"));
	  p$2.measure("".concat(preamble, " ").concat(name), "".concat(preamble, " ").concat(name, " begins"), "".concat(preamble, " ").concat(name, " ends"));
	};
	var perf = {
	  begin: begin,
	  end: end
	};

	var noop$2 = function noop() {};
	function isWatched(node) {
	  var i2svg = node.getAttribute ? node.getAttribute(DATA_FA_I2SVG) : null;
	  return typeof i2svg === 'string';
	}
	function hasPrefixAndIcon(node) {
	  var prefix = node.getAttribute ? node.getAttribute(DATA_PREFIX) : null;
	  var icon = node.getAttribute ? node.getAttribute(DATA_ICON) : null;
	  return prefix && icon;
	}
	function hasBeenReplaced(node) {
	  return node && node.classList && node.classList.contains && node.classList.contains(config.replacementClass);
	}
	function getMutator() {
	  if (config.autoReplaceSvg === true) {
	    return mutators.replace;
	  }
	  var mutator = mutators[config.autoReplaceSvg];
	  return mutator || mutators.replace;
	}
	function createElementNS(tag) {
	  return DOCUMENT.createElementNS('http://www.w3.org/2000/svg', tag);
	}
	function createElement(tag) {
	  return DOCUMENT.createElement(tag);
	}
	function convertSVG(abstractObj) {
	  var params = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
	  var _params$ceFn = params.ceFn,
	    ceFn = _params$ceFn === void 0 ? abstractObj.tag === 'svg' ? createElementNS : createElement : _params$ceFn;
	  if (typeof abstractObj === 'string') {
	    return DOCUMENT.createTextNode(abstractObj);
	  }
	  var tag = ceFn(abstractObj.tag);
	  Object.keys(abstractObj.attributes || []).forEach(function (key) {
	    tag.setAttribute(key, abstractObj.attributes[key]);
	  });
	  var children = abstractObj.children || [];
	  children.forEach(function (child) {
	    tag.appendChild(convertSVG(child, {
	      ceFn: ceFn
	    }));
	  });
	  return tag;
	}
	function nodeAsComment(node) {
	  var comment = " ".concat(node.outerHTML, " ");
	  /* BEGIN.ATTRIBUTION */
	  comment = "".concat(comment, "Font Awesome fontawesome.com ");
	  /* END.ATTRIBUTION */
	  return comment;
	}
	var mutators = {
	  replace: function replace(mutation) {
	    var node = mutation[0];
	    if (node.parentNode) {
	      mutation[1].forEach(function (abstract) {
	        node.parentNode.insertBefore(convertSVG(abstract), node);
	      });
	      if (node.getAttribute(DATA_FA_I2SVG) === null && config.keepOriginalSource) {
	        var comment = DOCUMENT.createComment(nodeAsComment(node));
	        node.parentNode.replaceChild(comment, node);
	      } else {
	        node.remove();
	      }
	    }
	  },
	  nest: function nest(mutation) {
	    var node = mutation[0];
	    var abstract = mutation[1];

	    // If we already have a replaced node we do not want to continue nesting within it.
	    // Short-circuit to the standard replacement
	    if (~classArray(node).indexOf(config.replacementClass)) {
	      return mutators.replace(mutation);
	    }
	    var forSvg = new RegExp("".concat(config.cssPrefix, "-.*"));
	    delete abstract[0].attributes.id;
	    if (abstract[0].attributes.class) {
	      var splitClasses = abstract[0].attributes.class.split(' ').reduce(function (acc, cls) {
	        if (cls === config.replacementClass || cls.match(forSvg)) {
	          acc.toSvg.push(cls);
	        } else {
	          acc.toNode.push(cls);
	        }
	        return acc;
	      }, {
	        toNode: [],
	        toSvg: []
	      });
	      abstract[0].attributes.class = splitClasses.toSvg.join(' ');
	      if (splitClasses.toNode.length === 0) {
	        node.removeAttribute('class');
	      } else {
	        node.setAttribute('class', splitClasses.toNode.join(' '));
	      }
	    }
	    var newInnerHTML = abstract.map(function (a) {
	      return toHtml(a);
	    }).join('\n');
	    node.setAttribute(DATA_FA_I2SVG, '');
	    node.innerHTML = newInnerHTML;
	  }
	};
	function performOperationSync(op) {
	  op();
	}
	function perform(mutations, callback) {
	  var callbackFunction = typeof callback === 'function' ? callback : noop$2;
	  if (mutations.length === 0) {
	    callbackFunction();
	  } else {
	    var frame = performOperationSync;
	    if (config.mutateApproach === MUTATION_APPROACH_ASYNC) {
	      frame = WINDOW.requestAnimationFrame || performOperationSync;
	    }
	    frame(function () {
	      var mutator = getMutator();
	      var mark = perf.begin('mutate');
	      mutations.map(mutator);
	      mark();
	      callbackFunction();
	    });
	  }
	}
	var disabled = false;
	function disableObservation() {
	  disabled = true;
	}
	function enableObservation() {
	  disabled = false;
	}
	var mo = null;
	function observe(options) {
	  if (!MUTATION_OBSERVER) {
	    return;
	  }
	  if (!config.observeMutations) {
	    return;
	  }
	  var _options$treeCallback = options.treeCallback,
	    treeCallback = _options$treeCallback === void 0 ? noop$2 : _options$treeCallback,
	    _options$nodeCallback = options.nodeCallback,
	    nodeCallback = _options$nodeCallback === void 0 ? noop$2 : _options$nodeCallback,
	    _options$pseudoElemen = options.pseudoElementsCallback,
	    pseudoElementsCallback = _options$pseudoElemen === void 0 ? noop$2 : _options$pseudoElemen,
	    _options$observeMutat = options.observeMutationsRoot,
	    observeMutationsRoot = _options$observeMutat === void 0 ? DOCUMENT : _options$observeMutat;
	  mo = new MUTATION_OBSERVER(function (objects) {
	    if (disabled) return;
	    var defaultPrefix = getDefaultUsablePrefix();
	    toArray(objects).forEach(function (mutationRecord) {
	      if (mutationRecord.type === 'childList' && mutationRecord.addedNodes.length > 0 && !isWatched(mutationRecord.addedNodes[0])) {
	        if (config.searchPseudoElements) {
	          pseudoElementsCallback(mutationRecord.target);
	        }
	        treeCallback(mutationRecord.target);
	      }
	      if (mutationRecord.type === 'attributes' && mutationRecord.target.parentNode && config.searchPseudoElements) {
	        pseudoElementsCallback([mutationRecord.target], true);
	      }
	      if (mutationRecord.type === 'attributes' && isWatched(mutationRecord.target) && ~ATTRIBUTES_WATCHED_FOR_MUTATION.indexOf(mutationRecord.attributeName)) {
	        if (mutationRecord.attributeName === 'class' && hasPrefixAndIcon(mutationRecord.target)) {
	          var _getCanonicalIcon = getCanonicalIcon(classArray(mutationRecord.target)),
	            prefix = _getCanonicalIcon.prefix,
	            iconName = _getCanonicalIcon.iconName;
	          mutationRecord.target.setAttribute(DATA_PREFIX, prefix || defaultPrefix);
	          if (iconName) mutationRecord.target.setAttribute(DATA_ICON, iconName);
	        } else if (hasBeenReplaced(mutationRecord.target)) {
	          nodeCallback(mutationRecord.target);
	        }
	      }
	    });
	  });
	  if (!IS_DOM) return;
	  mo.observe(observeMutationsRoot, {
	    childList: true,
	    attributes: true,
	    characterData: true,
	    subtree: true
	  });
	}
	function disconnect() {
	  if (!mo) return;
	  mo.disconnect();
	}

	function styleParser (node) {
	  var style = node.getAttribute('style');
	  var val = [];
	  if (style) {
	    val = style.split(';').reduce(function (acc, style) {
	      var styles = style.split(':');
	      var prop = styles[0];
	      var value = styles.slice(1);
	      if (prop && value.length > 0) {
	        acc[prop] = value.join(':').trim();
	      }
	      return acc;
	    }, {});
	  }
	  return val;
	}

	function classParser (node) {
	  var existingPrefix = node.getAttribute('data-prefix');
	  var existingIconName = node.getAttribute('data-icon');
	  var innerText = node.innerText !== undefined ? node.innerText.trim() : '';
	  var val = getCanonicalIcon(classArray(node));
	  if (!val.prefix) {
	    val.prefix = getDefaultUsablePrefix();
	  }
	  if (existingPrefix && existingIconName) {
	    val.prefix = existingPrefix;
	    val.iconName = existingIconName;
	  }
	  if (val.iconName && val.prefix) {
	    return val;
	  }
	  if (val.prefix && innerText.length > 0) {
	    val.iconName = byLigature(val.prefix, node.innerText) || byUnicode(val.prefix, toHex(node.innerText));
	  }
	  if (!val.iconName && config.autoFetchSvg && node.firstChild && node.firstChild.nodeType === Node.TEXT_NODE) {
	    val.iconName = node.firstChild.data;
	  }
	  return val;
	}

	function attributesParser (node) {
	  var extraAttributes = toArray(node.attributes).reduce(function (acc, attr) {
	    if (acc.name !== 'class' && acc.name !== 'style') {
	      acc[attr.name] = attr.value;
	    }
	    return acc;
	  }, {});
	  return extraAttributes;
	}

	function blankMeta() {
	  return {
	    iconName: null,
	    prefix: null,
	    transform: meaninglessTransform,
	    symbol: false,
	    mask: {
	      iconName: null,
	      prefix: null,
	      rest: []
	    },
	    maskId: null,
	    extra: {
	      classes: [],
	      styles: {},
	      attributes: {}
	    }
	  };
	}
	function parseMeta(node) {
	  var parser = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {
	    styleParser: true
	  };
	  var _classParser = classParser(node),
	    iconName = _classParser.iconName,
	    prefix = _classParser.prefix,
	    extraClasses = _classParser.rest;
	  var extraAttributes = attributesParser(node);
	  var pluginMeta = chainHooks('parseNodeAttributes', {}, node);
	  var extraStyles = parser.styleParser ? styleParser(node) : [];
	  return _objectSpread2({
	    iconName: iconName,
	    prefix: prefix,
	    transform: meaninglessTransform,
	    mask: {
	      iconName: null,
	      prefix: null,
	      rest: []
	    },
	    maskId: null,
	    symbol: false,
	    extra: {
	      classes: extraClasses,
	      styles: extraStyles,
	      attributes: extraAttributes
	    }
	  }, pluginMeta);
	}

	var styles$2 = namespace.styles;
	function generateMutation(node) {
	  var nodeMeta = config.autoReplaceSvg === 'nest' ? parseMeta(node, {
	    styleParser: false
	  }) : parseMeta(node);
	  if (~nodeMeta.extra.classes.indexOf(LAYERS_TEXT_CLASSNAME)) {
	    return callProvided('generateLayersText', node, nodeMeta);
	  } else {
	    return callProvided('generateSvgReplacementMutation', node, nodeMeta);
	  }
	}
	function getKnownPrefixes() {
	  return [].concat(_toConsumableArray(Yt), _toConsumableArray(Zt$1));
	}
	function onTree(root) {
	  var callback = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : null;
	  if (!IS_DOM) return Promise.resolve();
	  var htmlClassList = DOCUMENT.documentElement.classList;
	  var hclAdd = function hclAdd(suffix) {
	    return htmlClassList.add("".concat(HTML_CLASS_I2SVG_BASE_CLASS, "-").concat(suffix));
	  };
	  var hclRemove = function hclRemove(suffix) {
	    return htmlClassList.remove("".concat(HTML_CLASS_I2SVG_BASE_CLASS, "-").concat(suffix));
	  };
	  var prefixes = config.autoFetchSvg ? getKnownPrefixes() : Q.concat(Object.keys(styles$2));
	  if (!prefixes.includes('fa')) {
	    prefixes.push('fa');
	  }
	  var prefixesDomQuery = [".".concat(LAYERS_TEXT_CLASSNAME, ":not([").concat(DATA_FA_I2SVG, "])")].concat(prefixes.map(function (p$$1) {
	    return ".".concat(p$$1, ":not([").concat(DATA_FA_I2SVG, "])");
	  })).join(', ');
	  if (prefixesDomQuery.length === 0) {
	    return Promise.resolve();
	  }
	  var candidates = [];
	  try {
	    candidates = toArray(root.querySelectorAll(prefixesDomQuery));
	  } catch (e$$1) {
	    // noop
	  }
	  if (candidates.length > 0) {
	    hclAdd('pending');
	    hclRemove('complete');
	  } else {
	    return Promise.resolve();
	  }
	  var mark = perf.begin('onTree');
	  var mutations = candidates.reduce(function (acc, node) {
	    try {
	      var mutation = generateMutation(node);
	      if (mutation) {
	        acc.push(mutation);
	      }
	    } catch (e$$1) {
	      if (!PRODUCTION$1) {
	        if (e$$1.name === 'MissingIcon') {
	          console.error(e$$1);
	        }
	      }
	    }
	    return acc;
	  }, []);
	  return new Promise(function (resolve, reject) {
	    Promise.all(mutations).then(function (resolvedMutations) {
	      perform(resolvedMutations, function () {
	        hclAdd('active');
	        hclAdd('complete');
	        hclRemove('pending');
	        if (typeof callback === 'function') callback();
	        mark();
	        resolve();
	      });
	    }).catch(function (e$$1) {
	      mark();
	      reject(e$$1);
	    });
	  });
	}
	function onNode(node) {
	  var callback = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : null;
	  generateMutation(node).then(function (mutation) {
	    if (mutation) {
	      perform([mutation], callback);
	    }
	  });
	}
	function resolveIcons(next) {
	  return function (maybeIconDefinition) {
	    var params = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
	    var iconDefinition = (maybeIconDefinition || {}).icon ? maybeIconDefinition : findIconDefinition(maybeIconDefinition || {});
	    var mask = params.mask;
	    if (mask) {
	      mask = (mask || {}).icon ? mask : findIconDefinition(mask || {});
	    }
	    return next(iconDefinition, _objectSpread2(_objectSpread2({}, params), {}, {
	      mask: mask
	    }));
	  };
	}
	var render = function render(iconDefinition) {
	  var params = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
	  var _params$transform = params.transform,
	    transform = _params$transform === void 0 ? meaninglessTransform : _params$transform,
	    _params$symbol = params.symbol,
	    symbol = _params$symbol === void 0 ? false : _params$symbol,
	    _params$mask = params.mask,
	    mask = _params$mask === void 0 ? null : _params$mask,
	    _params$maskId = params.maskId,
	    maskId = _params$maskId === void 0 ? null : _params$maskId,
	    _params$classes = params.classes,
	    classes = _params$classes === void 0 ? [] : _params$classes,
	    _params$attributes = params.attributes,
	    attributes = _params$attributes === void 0 ? {} : _params$attributes,
	    _params$styles = params.styles,
	    styles = _params$styles === void 0 ? {} : _params$styles;
	  if (!iconDefinition) return;
	  var prefix = iconDefinition.prefix,
	    iconName = iconDefinition.iconName,
	    icon = iconDefinition.icon;
	  return domVariants(_objectSpread2({
	    type: 'icon'
	  }, iconDefinition), function () {
	    callHooks('beforeDOMElementCreation', {
	      iconDefinition: iconDefinition,
	      params: params
	    });
	    return makeInlineSvgAbstract({
	      icons: {
	        main: asFoundIcon(icon),
	        mask: mask ? asFoundIcon(mask.icon) : {
	          found: false,
	          width: null,
	          height: null,
	          icon: {}
	        }
	      },
	      prefix: prefix,
	      iconName: iconName,
	      transform: _objectSpread2(_objectSpread2({}, meaninglessTransform), transform),
	      symbol: symbol,
	      maskId: maskId,
	      extra: {
	        attributes: attributes,
	        styles: styles,
	        classes: classes
	      }
	    });
	  });
	};
	var ReplaceElements = {
	  mixout: function mixout() {
	    return {
	      icon: resolveIcons(render)
	    };
	  },
	  hooks: function hooks() {
	    return {
	      mutationObserverCallbacks: function mutationObserverCallbacks(accumulator) {
	        accumulator.treeCallback = onTree;
	        accumulator.nodeCallback = onNode;
	        return accumulator;
	      }
	    };
	  },
	  provides: function provides(providers$$1) {
	    providers$$1.i2svg = function (params) {
	      var _params$node = params.node,
	        node = _params$node === void 0 ? DOCUMENT : _params$node,
	        _params$callback = params.callback,
	        callback = _params$callback === void 0 ? function () {} : _params$callback;
	      return onTree(node, callback);
	    };
	    providers$$1.generateSvgReplacementMutation = function (node, nodeMeta) {
	      var iconName = nodeMeta.iconName,
	        prefix = nodeMeta.prefix,
	        transform = nodeMeta.transform,
	        symbol = nodeMeta.symbol,
	        mask = nodeMeta.mask,
	        maskId = nodeMeta.maskId,
	        extra = nodeMeta.extra;
	      return new Promise(function (resolve, reject) {
	        Promise.all([findIcon(iconName, prefix), mask.iconName ? findIcon(mask.iconName, mask.prefix) : Promise.resolve({
	          found: false,
	          width: 512,
	          height: 512,
	          icon: {}
	        })]).then(function (_ref) {
	          var _ref2 = _slicedToArray(_ref, 2),
	            main = _ref2[0],
	            mask = _ref2[1];
	          resolve([node, makeInlineSvgAbstract({
	            icons: {
	              main: main,
	              mask: mask
	            },
	            prefix: prefix,
	            iconName: iconName,
	            transform: transform,
	            symbol: symbol,
	            maskId: maskId,
	            extra: extra,
	            watchable: true
	          })]);
	        }).catch(reject);
	      });
	    };
	    providers$$1.generateAbstractIcon = function (_ref3) {
	      var children = _ref3.children,
	        attributes = _ref3.attributes,
	        main = _ref3.main,
	        transform = _ref3.transform,
	        styles = _ref3.styles;
	      var styleString = joinStyles(styles);
	      if (styleString.length > 0) {
	        attributes['style'] = styleString;
	      }
	      var nextChild;
	      if (transformIsMeaningful(transform)) {
	        nextChild = callProvided('generateAbstractTransformGrouping', {
	          main: main,
	          transform: transform,
	          containerWidth: main.width,
	          iconWidth: main.width
	        });
	      }
	      children.push(nextChild || main.icon);
	      return {
	        children: children,
	        attributes: attributes
	      };
	    };
	  }
	};

	var Layers = {
	  mixout: function mixout() {
	    return {
	      layer: function layer(assembler) {
	        var params = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
	        var _params$classes = params.classes,
	          classes = _params$classes === void 0 ? [] : _params$classes;
	        return domVariants({
	          type: 'layer'
	        }, function () {
	          callHooks('beforeDOMElementCreation', {
	            assembler: assembler,
	            params: params
	          });
	          var children = [];
	          assembler(function (args) {
	            Array.isArray(args) ? args.map(function (a) {
	              children = children.concat(a.abstract);
	            }) : children = children.concat(args.abstract);
	          });
	          return [{
	            tag: 'span',
	            attributes: {
	              class: ["".concat(config.cssPrefix, "-layers")].concat(_toConsumableArray(classes)).join(' ')
	            },
	            children: children
	          }];
	        });
	      }
	    };
	  }
	};

	var LayersCounter = {
	  mixout: function mixout() {
	    return {
	      counter: function counter(content) {
	        var params = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
	        var _params$title = params.title,
	          title = _params$title === void 0 ? null : _params$title,
	          _params$classes = params.classes,
	          classes = _params$classes === void 0 ? [] : _params$classes,
	          _params$attributes = params.attributes,
	          attributes = _params$attributes === void 0 ? {} : _params$attributes,
	          _params$styles = params.styles,
	          styles = _params$styles === void 0 ? {} : _params$styles;
	        return domVariants({
	          type: 'counter',
	          content: content
	        }, function () {
	          callHooks('beforeDOMElementCreation', {
	            content: content,
	            params: params
	          });
	          return makeLayersCounterAbstract({
	            content: content.toString(),
	            title: title,
	            extra: {
	              attributes: attributes,
	              styles: styles,
	              classes: ["".concat(config.cssPrefix, "-layers-counter")].concat(_toConsumableArray(classes))
	            }
	          });
	        });
	      }
	    };
	  }
	};

	var LayersText = {
	  mixout: function mixout() {
	    return {
	      text: function text(content) {
	        var params = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
	        var _params$transform = params.transform,
	          transform = _params$transform === void 0 ? meaninglessTransform : _params$transform,
	          _params$classes = params.classes,
	          classes = _params$classes === void 0 ? [] : _params$classes,
	          _params$attributes = params.attributes,
	          attributes = _params$attributes === void 0 ? {} : _params$attributes,
	          _params$styles = params.styles,
	          styles = _params$styles === void 0 ? {} : _params$styles;
	        return domVariants({
	          type: 'text',
	          content: content
	        }, function () {
	          callHooks('beforeDOMElementCreation', {
	            content: content,
	            params: params
	          });
	          return makeLayersTextAbstract({
	            content: content,
	            transform: _objectSpread2(_objectSpread2({}, meaninglessTransform), transform),
	            extra: {
	              attributes: attributes,
	              styles: styles,
	              classes: ["".concat(config.cssPrefix, "-layers-text")].concat(_toConsumableArray(classes))
	            }
	          });
	        });
	      }
	    };
	  },
	  provides: function provides(providers$$1) {
	    providers$$1.generateLayersText = function (node, nodeMeta) {
	      var transform = nodeMeta.transform,
	        extra = nodeMeta.extra;
	      var width = null;
	      var height = null;
	      if (IS_IE) {
	        var computedFontSize = parseInt(getComputedStyle(node).fontSize, 10);
	        var boundingClientRect = node.getBoundingClientRect();
	        width = boundingClientRect.width / computedFontSize;
	        height = boundingClientRect.height / computedFontSize;
	      }
	      return Promise.resolve([node, makeLayersTextAbstract({
	        content: node.innerHTML,
	        width: width,
	        height: height,
	        transform: transform,
	        extra: extra,
	        watchable: true
	      })]);
	    };
	  }
	};

	var CLEAN_CONTENT_PATTERN = new RegExp("\"", 'ug');
	var SECONDARY_UNICODE_RANGE = [1105920, 1112319];
	var _FONT_FAMILY_WEIGHT_TO_PREFIX = _objectSpread2(_objectSpread2(_objectSpread2(_objectSpread2({}, {
	  FontAwesome: {
	    normal: 'fas',
	    400: 'fas'
	  }
	}), Ct), ro), dl);
	var FONT_FAMILY_WEIGHT_TO_PREFIX = Object.keys(_FONT_FAMILY_WEIGHT_TO_PREFIX).reduce(function (acc, key) {
	  acc[key.toLowerCase()] = _FONT_FAMILY_WEIGHT_TO_PREFIX[key];
	  return acc;
	}, {});
	var FONT_FAMILY_WEIGHT_FALLBACK = Object.keys(FONT_FAMILY_WEIGHT_TO_PREFIX).reduce(function (acc, fontFamily) {
	  var weights = FONT_FAMILY_WEIGHT_TO_PREFIX[fontFamily];
	  acc[fontFamily] = weights[900] || _toConsumableArray(Object.entries(weights))[0][1];
	  return acc;
	}, {});

	// Return hex value of *first* character in `content`
	function hexValueFromContent(content) {
	  var cleaned = content.replace(CLEAN_CONTENT_PATTERN, '');
	  return toHex(_toConsumableArray(cleaned)[0] || '');
	}

	// Check if it's a secondary Duotone layer, by checking if:
	// - Unicode value in `content` is repeated
	// - Unicode value in `content` is above 0x10000
	// - The "ss01" font feature is enabled on the `content`
	function isSecondaryLayer(styles) {
	  var hasStylisticSet = styles.getPropertyValue('font-feature-settings').includes('ss01');
	  var content = styles.getPropertyValue('content');
	  var cleaned = content.replace(CLEAN_CONTENT_PATTERN, '');
	  var codePoint = cleaned.codePointAt(0);
	  var isPrependTen = codePoint >= SECONDARY_UNICODE_RANGE[0] && codePoint <= SECONDARY_UNICODE_RANGE[1];
	  var isDoubled = cleaned.length === 2 ? cleaned[0] === cleaned[1] : false;
	  return isPrependTen || isDoubled || hasStylisticSet;
	}
	function getPrefix(fontFamily, fontWeight) {
	  var fontFamilySanitized = fontFamily.replace(/^['"]|['"]$/g, '').toLowerCase();
	  var fontWeightInteger = parseInt(fontWeight);
	  var fontWeightSanitized = isNaN(fontWeightInteger) ? 'normal' : fontWeightInteger;
	  return (FONT_FAMILY_WEIGHT_TO_PREFIX[fontFamilySanitized] || {})[fontWeightSanitized] || FONT_FAMILY_WEIGHT_FALLBACK[fontFamilySanitized];
	}
	function replaceForPosition(node, position) {
	  var pendingAttribute = "".concat(DATA_FA_PSEUDO_ELEMENT_PENDING).concat(position.replace(':', '-'));
	  return new Promise(function (resolve, reject) {
	    if (node.getAttribute(pendingAttribute) !== null) {
	      // This node is already being processed
	      return resolve();
	    }
	    var children = toArray(node.children);
	    var alreadyProcessedPseudoElement = children.filter(function (c$$1) {
	      return c$$1.getAttribute(DATA_FA_PSEUDO_ELEMENT) === position;
	    })[0];
	    var styles = WINDOW.getComputedStyle(node, position);
	    var fontFamily = styles.getPropertyValue('font-family');
	    var fontFamilyMatch = fontFamily.match(FONT_FAMILY_PATTERN);
	    var fontWeight = styles.getPropertyValue('font-weight');
	    var content = styles.getPropertyValue('content');
	    if (alreadyProcessedPseudoElement && !fontFamilyMatch) {
	      // If we've already processed it but the current computed style does not result in a font-family,
	      // that probably means that a class name that was previously present to make the icon has been
	      // removed. So we now should delete the icon.
	      node.removeChild(alreadyProcessedPseudoElement);
	      return resolve();
	    } else if (fontFamilyMatch && content !== 'none' && content !== '') {
	      var _content = styles.getPropertyValue('content');
	      var prefix = getPrefix(fontFamily, fontWeight);
	      var hexValue = hexValueFromContent(_content);
	      var isV4 = fontFamilyMatch[0].startsWith('FontAwesome');
	      var isSecondary = isSecondaryLayer(styles);
	      var iconName = byUnicode(prefix, hexValue);
	      var iconIdentifier = iconName;
	      if (isV4) {
	        var iconName4 = byOldUnicode(hexValue);
	        if (iconName4.iconName && iconName4.prefix) {
	          iconName = iconName4.iconName;
	          prefix = iconName4.prefix;
	        }
	      }

	      // Only convert the pseudo element in this ::before/::after position into an icon if we haven't
	      // already done so with the same prefix and iconName
	      if (iconName && !isSecondary && (!alreadyProcessedPseudoElement || alreadyProcessedPseudoElement.getAttribute(DATA_PREFIX) !== prefix || alreadyProcessedPseudoElement.getAttribute(DATA_ICON) !== iconIdentifier)) {
	        node.setAttribute(pendingAttribute, iconIdentifier);
	        if (alreadyProcessedPseudoElement) {
	          // Delete the old one, since we're replacing it with a new one
	          node.removeChild(alreadyProcessedPseudoElement);
	        }
	        var meta = blankMeta();
	        var extra = meta.extra;
	        extra.attributes[DATA_FA_PSEUDO_ELEMENT] = position;
	        findIcon(iconName, prefix).then(function (main) {
	          var abstract = makeInlineSvgAbstract(_objectSpread2(_objectSpread2({}, meta), {}, {
	            icons: {
	              main: main,
	              mask: emptyCanonicalIcon()
	            },
	            prefix: prefix,
	            iconName: iconIdentifier,
	            extra: extra,
	            watchable: true
	          }));
	          var element = DOCUMENT.createElementNS('http://www.w3.org/2000/svg', 'svg');
	          if (position === '::before') {
	            node.insertBefore(element, node.firstChild);
	          } else {
	            node.appendChild(element);
	          }
	          element.outerHTML = abstract.map(function (a$$1) {
	            return toHtml(a$$1);
	          }).join('\n');
	          node.removeAttribute(pendingAttribute);
	          resolve();
	        }).catch(reject);
	      } else {
	        resolve();
	      }
	    } else {
	      resolve();
	    }
	  });
	}
	function replace(node) {
	  return Promise.all([replaceForPosition(node, '::before'), replaceForPosition(node, '::after')]);
	}
	function processable(node) {
	  return node.parentNode !== document.head && !~TAGNAMES_TO_SKIP_FOR_PSEUDOELEMENTS.indexOf(node.tagName.toUpperCase()) && !node.getAttribute(DATA_FA_PSEUDO_ELEMENT) && (!node.parentNode || node.parentNode.tagName !== 'svg');
	}
	var hasPseudoElement = function hasPseudoElement(selector) {
	  return !!selector && PSEUDO_ELEMENTS.some(function (pseudoSelector) {
	    return selector.includes(pseudoSelector);
	  });
	};

	// Return selectors from all available stylesheets that have
	// pseudo-elements defined.
	var parseCSSRuleForPseudos = function parseCSSRuleForPseudos(selectorText) {
	  if (!selectorText) return [];
	  var selectorSet = new Set();
	  var selectors = selectorText.split(/,(?![^()]*\))/).map(function (s$$1) {
	    return s$$1.trim();
	  });
	  selectors = selectors.flatMap(function (selector) {
	    return selector.includes('(') ? selector : selector.split(',').map(function (s$$1) {
	      return s$$1.trim();
	    });
	  });
	  var _iterator = _createForOfIteratorHelper(selectors),
	    _step;
	  try {
	    for (_iterator.s(); !(_step = _iterator.n()).done;) {
	      var selector = _step.value;
	      if (hasPseudoElement(selector)) {
	        // Remove pseudo-elements from the selector
	        var selectorWithoutPseudo = PSEUDO_ELEMENTS.reduce(function (acc, pseudoSelector) {
	          return acc.replace(pseudoSelector, '');
	        }, selector);
	        if (selectorWithoutPseudo !== '' && selectorWithoutPseudo !== '*') {
	          selectorSet.add(selectorWithoutPseudo);
	        }
	      }
	    }
	  } catch (err) {
	    _iterator.e(err);
	  } finally {
	    _iterator.f();
	  }
	  return selectorSet;
	};
	function searchPseudoElements(root) {
	  var useAsNodeList = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : false;
	  if (!IS_DOM) return;
	  var nodeList;
	  if (useAsNodeList) {
	    nodeList = root;
	  } else if (config.searchPseudoElementsFullScan) {
	    nodeList = root.querySelectorAll('*');
	  } else {
	    // Get elements that have pseudo elements defined in the CSS
	    var selectorSet = new Set();
	    var _iterator2 = _createForOfIteratorHelper(document.styleSheets),
	      _step2;
	    try {
	      for (_iterator2.s(); !(_step2 = _iterator2.n()).done;) {
	        var stylesheet = _step2.value;
	        try {
	          var _iterator3 = _createForOfIteratorHelper(stylesheet.cssRules),
	            _step3;
	          try {
	            for (_iterator3.s(); !(_step3 = _iterator3.n()).done;) {
	              var rule = _step3.value;
	              var parsedSelectors = parseCSSRuleForPseudos(rule.selectorText);
	              var _iterator4 = _createForOfIteratorHelper(parsedSelectors),
	                _step4;
	              try {
	                for (_iterator4.s(); !(_step4 = _iterator4.n()).done;) {
	                  var selector = _step4.value;
	                  selectorSet.add(selector);
	                }
	              } catch (err) {
	                _iterator4.e(err);
	              } finally {
	                _iterator4.f();
	              }
	            }
	          } catch (err) {
	            _iterator3.e(err);
	          } finally {
	            _iterator3.f();
	          }
	        } catch (e$$1) {
	          if (config.searchPseudoElementsWarnings) {
	            console.warn("Font Awesome: cannot parse stylesheet: ".concat(stylesheet.href, " (").concat(e$$1.message, ")\nIf it declares any Font Awesome CSS pseudo-elements, they will not be rendered as SVG icons. Add crossorigin=\"anonymous\" to the <link>, enable searchPseudoElementsFullScan for slower but more thorough DOM parsing, or suppress this warning by setting searchPseudoElementsWarnings to false."));
	          }
	        }
	      }
	    } catch (err) {
	      _iterator2.e(err);
	    } finally {
	      _iterator2.f();
	    }
	    if (!selectorSet.size) return;
	    var cleanSelectors = Array.from(selectorSet).join(', ');
	    try {
	      nodeList = root.querySelectorAll(cleanSelectors);
	    } catch (_unused) {} // eslint-disable-line no-empty
	  }
	  return new Promise(function (resolve, reject) {
	    var operations = toArray(nodeList).filter(processable).map(replace);
	    var end = perf.begin('searchPseudoElements');
	    disableObservation();
	    Promise.all(operations).then(function () {
	      end();
	      enableObservation();
	      resolve();
	    }).catch(function () {
	      end();
	      enableObservation();
	      reject();
	    });
	  });
	}
	var PseudoElements = {
	  hooks: function hooks() {
	    return {
	      mutationObserverCallbacks: function mutationObserverCallbacks(accumulator) {
	        accumulator.pseudoElementsCallback = searchPseudoElements;
	        return accumulator;
	      }
	    };
	  },
	  provides: function provides(providers) {
	    providers.pseudoElements2svg = function (params) {
	      var _params$node = params.node,
	        node = _params$node === void 0 ? DOCUMENT : _params$node;
	      if (config.searchPseudoElements) {
	        searchPseudoElements(node);
	      }
	    };
	  }
	};

	var _unwatched = false;
	var MutationObserver$1 = {
	  mixout: function mixout() {
	    return {
	      dom: {
	        unwatch: function unwatch() {
	          disableObservation();
	          _unwatched = true;
	        }
	      }
	    };
	  },
	  hooks: function hooks() {
	    return {
	      bootstrap: function bootstrap() {
	        observe(chainHooks('mutationObserverCallbacks', {}));
	      },
	      noAuto: function noAuto() {
	        disconnect();
	      },
	      watch: function watch(params) {
	        var observeMutationsRoot = params.observeMutationsRoot;
	        if (_unwatched) {
	          enableObservation();
	        } else {
	          observe(chainHooks('mutationObserverCallbacks', {
	            observeMutationsRoot: observeMutationsRoot
	          }));
	        }
	      }
	    };
	  }
	};

	var parseTransformString = function parseTransformString(transformString) {
	  var transform = {
	    size: 16,
	    x: 0,
	    y: 0,
	    flipX: false,
	    flipY: false,
	    rotate: 0
	  };
	  return transformString.toLowerCase().split(' ').reduce(function (acc, n) {
	    var parts = n.toLowerCase().split('-');
	    var first = parts[0];
	    var rest = parts.slice(1).join('-');
	    if (first && rest === 'h') {
	      acc.flipX = true;
	      return acc;
	    }
	    if (first && rest === 'v') {
	      acc.flipY = true;
	      return acc;
	    }
	    rest = parseFloat(rest);
	    if (isNaN(rest)) {
	      return acc;
	    }
	    switch (first) {
	      case 'grow':
	        acc.size = acc.size + rest;
	        break;
	      case 'shrink':
	        acc.size = acc.size - rest;
	        break;
	      case 'left':
	        acc.x = acc.x - rest;
	        break;
	      case 'right':
	        acc.x = acc.x + rest;
	        break;
	      case 'up':
	        acc.y = acc.y - rest;
	        break;
	      case 'down':
	        acc.y = acc.y + rest;
	        break;
	      case 'rotate':
	        acc.rotate = acc.rotate + rest;
	        break;
	    }
	    return acc;
	  }, transform);
	};
	var PowerTransforms = {
	  mixout: function mixout() {
	    return {
	      parse: {
	        transform: function transform(transformString) {
	          return parseTransformString(transformString);
	        }
	      }
	    };
	  },
	  hooks: function hooks() {
	    return {
	      parseNodeAttributes: function parseNodeAttributes(accumulator, node) {
	        var transformString = node.getAttribute('data-fa-transform');
	        if (transformString) {
	          accumulator.transform = parseTransformString(transformString);
	        }
	        return accumulator;
	      }
	    };
	  },
	  provides: function provides(providers) {
	    providers.generateAbstractTransformGrouping = function (_ref) {
	      var main = _ref.main,
	        transform = _ref.transform,
	        containerWidth = _ref.containerWidth,
	        iconWidth = _ref.iconWidth;
	      var outer = {
	        transform: "translate(".concat(containerWidth / 2, " 256)")
	      };
	      var innerTranslate = "translate(".concat(transform.x * 32, ", ").concat(transform.y * 32, ") ");
	      var innerScale = "scale(".concat(transform.size / 16 * (transform.flipX ? -1 : 1), ", ").concat(transform.size / 16 * (transform.flipY ? -1 : 1), ") ");
	      var innerRotate = "rotate(".concat(transform.rotate, " 0 0)");
	      var inner = {
	        transform: "".concat(innerTranslate, " ").concat(innerScale, " ").concat(innerRotate)
	      };
	      var path = {
	        transform: "translate(".concat(iconWidth / 2 * -1, " -256)")
	      };
	      var operations = {
	        outer: outer,
	        inner: inner,
	        path: path
	      };
	      return {
	        tag: 'g',
	        attributes: _objectSpread2({}, operations.outer),
	        children: [{
	          tag: 'g',
	          attributes: _objectSpread2({}, operations.inner),
	          children: [{
	            tag: main.icon.tag,
	            children: main.icon.children,
	            attributes: _objectSpread2(_objectSpread2({}, main.icon.attributes), operations.path)
	          }]
	        }]
	      };
	    };
	  }
	};

	var ALL_SPACE = {
	  x: 0,
	  y: 0,
	  width: '100%',
	  height: '100%'
	};
	function fillBlack(abstract) {
	  var force = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : true;
	  if (abstract.attributes && (abstract.attributes.fill || force)) {
	    abstract.attributes.fill = 'black';
	  }
	  return abstract;
	}
	function deGroup(abstract) {
	  if (abstract.tag === 'g') {
	    return abstract.children;
	  } else {
	    return [abstract];
	  }
	}
	var Masks = {
	  hooks: function hooks() {
	    return {
	      parseNodeAttributes: function parseNodeAttributes(accumulator, node) {
	        var maskData = node.getAttribute('data-fa-mask');
	        var mask = !maskData ? emptyCanonicalIcon() : getCanonicalIcon(maskData.split(' ').map(function (i) {
	          return i.trim();
	        }));
	        if (!mask.prefix) {
	          mask.prefix = getDefaultUsablePrefix();
	        }
	        accumulator.mask = mask;
	        accumulator.maskId = node.getAttribute('data-fa-mask-id');
	        return accumulator;
	      }
	    };
	  },
	  provides: function provides(providers) {
	    providers.generateAbstractMask = function (_ref) {
	      var children = _ref.children,
	        attributes = _ref.attributes,
	        main = _ref.main,
	        mask = _ref.mask,
	        explicitMaskId = _ref.maskId,
	        transform = _ref.transform;
	      var mainWidth = main.width,
	        mainPath = main.icon;
	      var maskWidth = mask.width,
	        maskPath = mask.icon;
	      var trans = transformForSvg({
	        transform: transform,
	        containerWidth: maskWidth,
	        iconWidth: mainWidth
	      });
	      var maskRect = {
	        tag: 'rect',
	        attributes: _objectSpread2(_objectSpread2({}, ALL_SPACE), {}, {
	          fill: 'white'
	        })
	      };
	      var maskInnerGroupChildrenMixin = mainPath.children ? {
	        children: mainPath.children.map(fillBlack)
	      } : {};
	      var maskInnerGroup = {
	        tag: 'g',
	        attributes: _objectSpread2({}, trans.inner),
	        children: [fillBlack(_objectSpread2({
	          tag: mainPath.tag,
	          attributes: _objectSpread2(_objectSpread2({}, mainPath.attributes), trans.path)
	        }, maskInnerGroupChildrenMixin))]
	      };
	      var maskOuterGroup = {
	        tag: 'g',
	        attributes: _objectSpread2({}, trans.outer),
	        children: [maskInnerGroup]
	      };
	      var maskId = "mask-".concat(explicitMaskId || nextUniqueId());
	      var clipId = "clip-".concat(explicitMaskId || nextUniqueId());
	      var maskTag = {
	        tag: 'mask',
	        attributes: _objectSpread2(_objectSpread2({}, ALL_SPACE), {}, {
	          id: maskId,
	          maskUnits: 'userSpaceOnUse',
	          maskContentUnits: 'userSpaceOnUse'
	        }),
	        children: [maskRect, maskOuterGroup]
	      };
	      var defs = {
	        tag: 'defs',
	        children: [{
	          tag: 'clipPath',
	          attributes: {
	            id: clipId
	          },
	          children: deGroup(maskPath)
	        }, maskTag]
	      };
	      children.push(defs, {
	        tag: 'rect',
	        attributes: _objectSpread2({
	          'fill': 'currentColor',
	          'clip-path': "url(#".concat(clipId, ")"),
	          'mask': "url(#".concat(maskId, ")")
	        }, ALL_SPACE)
	      });
	      return {
	        children: children,
	        attributes: attributes
	      };
	    };
	  }
	};

	var MissingIconIndicator = {
	  provides: function provides(providers) {
	    var reduceMotion = false;
	    if (WINDOW.matchMedia) {
	      reduceMotion = WINDOW.matchMedia('(prefers-reduced-motion: reduce)').matches;
	    }
	    providers.missingIconAbstract = function () {
	      var gChildren = [];
	      var FILL = {
	        fill: 'currentColor'
	      };
	      var ANIMATION_BASE = {
	        attributeType: 'XML',
	        repeatCount: 'indefinite',
	        dur: '2s'
	      };

	      // Ring
	      gChildren.push({
	        tag: 'path',
	        attributes: _objectSpread2(_objectSpread2({}, FILL), {}, {
	          d: 'M156.5,447.7l-12.6,29.5c-18.7-9.5-35.9-21.2-51.5-34.9l22.7-22.7C127.6,430.5,141.5,440,156.5,447.7z M40.6,272H8.5 c1.4,21.2,5.4,41.7,11.7,61.1L50,321.2C45.1,305.5,41.8,289,40.6,272z M40.6,240c1.4-18.8,5.2-37,11.1-54.1l-29.5-12.6 C14.7,194.3,10,216.7,8.5,240H40.6z M64.3,156.5c7.8-14.9,17.2-28.8,28.1-41.5L69.7,92.3c-13.7,15.6-25.5,32.8-34.9,51.5 L64.3,156.5z M397,419.6c-13.9,12-29.4,22.3-46.1,30.4l11.9,29.8c20.7-9.9,39.8-22.6,56.9-37.6L397,419.6z M115,92.4 c13.9-12,29.4-22.3,46.1-30.4l-11.9-29.8c-20.7,9.9-39.8,22.6-56.8,37.6L115,92.4z M447.7,355.5c-7.8,14.9-17.2,28.8-28.1,41.5 l22.7,22.7c13.7-15.6,25.5-32.9,34.9-51.5L447.7,355.5z M471.4,272c-1.4,18.8-5.2,37-11.1,54.1l29.5,12.6 c7.5-21.1,12.2-43.5,13.6-66.8H471.4z M321.2,462c-15.7,5-32.2,8.2-49.2,9.4v32.1c21.2-1.4,41.7-5.4,61.1-11.7L321.2,462z M240,471.4c-18.8-1.4-37-5.2-54.1-11.1l-12.6,29.5c21.1,7.5,43.5,12.2,66.8,13.6V471.4z M462,190.8c5,15.7,8.2,32.2,9.4,49.2h32.1 c-1.4-21.2-5.4-41.7-11.7-61.1L462,190.8z M92.4,397c-12-13.9-22.3-29.4-30.4-46.1l-29.8,11.9c9.9,20.7,22.6,39.8,37.6,56.9 L92.4,397z M272,40.6c18.8,1.4,36.9,5.2,54.1,11.1l12.6-29.5C317.7,14.7,295.3,10,272,8.5V40.6z M190.8,50 c15.7-5,32.2-8.2,49.2-9.4V8.5c-21.2,1.4-41.7,5.4-61.1,11.7L190.8,50z M442.3,92.3L419.6,115c12,13.9,22.3,29.4,30.5,46.1 l29.8-11.9C470,128.5,457.3,109.4,442.3,92.3z M397,92.4l22.7-22.7c-15.6-13.7-32.8-25.5-51.5-34.9l-12.6,29.5 C370.4,72.1,384.4,81.5,397,92.4z'
	        })
	      });
	      var OPACITY_ANIMATE = _objectSpread2(_objectSpread2({}, ANIMATION_BASE), {}, {
	        attributeName: 'opacity'
	      });
	      var dot = {
	        tag: 'circle',
	        attributes: _objectSpread2(_objectSpread2({}, FILL), {}, {
	          cx: '256',
	          cy: '364',
	          r: '28'
	        }),
	        children: []
	      };
	      if (!reduceMotion) {
	        dot.children.push({
	          tag: 'animate',
	          attributes: _objectSpread2(_objectSpread2({}, ANIMATION_BASE), {}, {
	            attributeName: 'r',
	            values: '28;14;28;28;14;28;'
	          })
	        }, {
	          tag: 'animate',
	          attributes: _objectSpread2(_objectSpread2({}, OPACITY_ANIMATE), {}, {
	            values: '1;0;1;1;0;1;'
	          })
	        });
	      }
	      gChildren.push(dot);
	      gChildren.push({
	        tag: 'path',
	        attributes: _objectSpread2(_objectSpread2({}, FILL), {}, {
	          opacity: '1',
	          d: 'M263.7,312h-16c-6.6,0-12-5.4-12-12c0-71,77.4-63.9,77.4-107.8c0-20-17.8-40.2-57.4-40.2c-29.1,0-44.3,9.6-59.2,28.7 c-3.9,5-11.1,6-16.2,2.4l-13.1-9.2c-5.6-3.9-6.9-11.8-2.6-17.2c21.2-27.2,46.4-44.7,91.2-44.7c52.3,0,97.4,29.8,97.4,80.2 c0,67.6-77.4,63.5-77.4,107.8C275.7,306.6,270.3,312,263.7,312z'
	        }),
	        children: reduceMotion ? [] : [{
	          tag: 'animate',
	          attributes: _objectSpread2(_objectSpread2({}, OPACITY_ANIMATE), {}, {
	            values: '1;0;0;0;0;1;'
	          })
	        }]
	      });
	      if (!reduceMotion) {
	        // Exclamation
	        gChildren.push({
	          tag: 'path',
	          attributes: _objectSpread2(_objectSpread2({}, FILL), {}, {
	            opacity: '0',
	            d: 'M232.5,134.5l7,168c0.3,6.4,5.6,11.5,12,11.5h9c6.4,0,11.7-5.1,12-11.5l7-168c0.3-6.8-5.2-12.5-12-12.5h-23 C237.7,122,232.2,127.7,232.5,134.5z'
	          }),
	          children: [{
	            tag: 'animate',
	            attributes: _objectSpread2(_objectSpread2({}, OPACITY_ANIMATE), {}, {
	              values: '0;0;1;1;0;0;'
	            })
	          }]
	        });
	      }
	      return {
	        tag: 'g',
	        attributes: {
	          class: 'missing'
	        },
	        children: gChildren
	      };
	    };
	  }
	};

	var SvgSymbols = {
	  hooks: function hooks() {
	    return {
	      parseNodeAttributes: function parseNodeAttributes(accumulator, node) {
	        var symbolData = node.getAttribute('data-fa-symbol');
	        var symbol = symbolData === null ? false : symbolData === '' ? true : symbolData;
	        accumulator['symbol'] = symbol;
	        return accumulator;
	      }
	    };
	  }
	};

	var plugins = [InjectCSS, ReplaceElements, Layers, LayersCounter, LayersText, PseudoElements, MutationObserver$1, PowerTransforms, Masks, MissingIconIndicator, SvgSymbols];

	registerPlugins(plugins, {
	  mixoutsTo: api
	});
	api.noAuto;
	api.config;
	api.library;
	api.dom;
	var parse$1 = api.parse;
	api.findIconDefinition;
	api.toHtml;
	var icon = api.icon;
	api.layer;
	api.text;
	api.counter;

	let PRODUCTION = false;

	try {
	  PRODUCTION = process.env.NODE_ENV === 'production';
	} catch (e) {}

	function log(...args) {
	  if (!PRODUCTION && console && typeof console.error === 'function') {
	    console.error(...args);
	  }
	}

	// Normalize icon arguments
	function normalizeIconArgs(icon) {
	  // this has everything that it needs to be rendered which means it was probably imported
	  // directly from an icon svg package
	  if (icon && typeof icon === 'object' && icon.prefix && icon.iconName && icon.icon) {
	    return icon
	  }

	  if (parse$1.icon) {
	    return parse$1.icon(icon)
	  }

	  // if the icon is null, there's nothing to do
	  if (icon === null) {
	    return null
	  }

	  // if the icon is an object and has a prefix and an icon name, return it
	  if (icon && typeof icon === 'object' && icon.prefix && icon.iconName) {
	    return icon
	  }

	  // if it's an array with length of two
	  if (Array.isArray(icon) && icon.length === 2) {
	    // use the first item as prefix, second as icon name
	    return { prefix: icon[0], iconName: icon[1] }
	  }

	  // if it's a string, use it as the icon name
	  if (typeof icon === 'string') {
	    return { prefix: 'fas', iconName: icon }
	  }
	}

	// creates an object with a key of key
	// and a value of value
	// if certain conditions are met
	function objectWithKey(key, value) {
	  // if the value is a non-empty array
	  // or it's not an array but it is truthy
	  // then create the object with the key and the value
	  // if not, return an empty array
	  return (Array.isArray(value) && value.length > 0) ||
	    (!Array.isArray(value) && value)
	    ? { [key]: value }
	    : {}
	}

	/* node_modules\@fortawesome\svelte-fontawesome\src\components\SvgElement.svelte generated by Svelte v4.2.20 */

	function create_fragment$a(ctx) {
		let svg;
		let svg_levels = [/*elementProps*/ ctx[2]];
		let svg_data = {};

		for (let i = 0; i < svg_levels.length; i += 1) {
			svg_data = assign(svg_data, svg_levels[i]);
		}

		return {
			c() {
				svg = svg_element("svg");
				set_svg_attributes(svg, svg_data);
			},
			m(target, anchor) {
				insert(target, svg, anchor);
				svg.innerHTML = /*markup*/ ctx[1];
				/*svg_binding*/ ctx[7](svg);
			},
			p: noop$3,
			i: noop$3,
			o: noop$3,
			d(detaching) {
				if (detaching) {
					detach(svg);
				}

				/*svg_binding*/ ctx[7](null);
			}
		};
	}

	function instance$a($$self, $$props, $$invalidate) {
		let { tag } = $$props;
		let { props } = $$props;
		let { children } = $$props;
		let { style = null } = $$props;
		let { ref = null } = $$props;

		if (tag !== 'svg') {
			throw new Error('SvgElement requires a tag of "svg"');
		}

		function processChildren(children) {
			return children?.reduce(
				(acc, child) => {
					return acc + (child.tag ? generateMarkup(child) : child);
				},
				''
			) || '';
		}

		function generateMarkup({ tag, props, children }) {
			// Generate a string setting key = value for each prop
			const attributes = Object.keys(props).map(key => `${key}="${props[key]}"`).join(' ');

			return `<${tag} ${attributes}>${processChildren(children)}</${tag}>`;
		}

		const markup = processChildren(children);
		const elementStyle = (props?.style) ? `${props.style}${style || ''}` : style;
		const elementProps = { ...props, style: elementStyle };

		function svg_binding($$value) {
			binding_callbacks[$$value ? 'unshift' : 'push'](() => {
				ref = $$value;
				$$invalidate(0, ref);
			});
		}

		$$self.$$set = $$props => {
			if ('tag' in $$props) $$invalidate(3, tag = $$props.tag);
			if ('props' in $$props) $$invalidate(4, props = $$props.props);
			if ('children' in $$props) $$invalidate(5, children = $$props.children);
			if ('style' in $$props) $$invalidate(6, style = $$props.style);
			if ('ref' in $$props) $$invalidate(0, ref = $$props.ref);
		};

		return [ref, markup, elementProps, tag, props, children, style, svg_binding];
	}

	class SvgElement extends SvelteComponent {
		constructor(options) {
			super();

			init(this, options, instance$a, create_fragment$a, safe_not_equal, {
				tag: 3,
				props: 4,
				children: 5,
				style: 6,
				ref: 0
			});
		}
	}

	/* node_modules\@fortawesome\svelte-fontawesome\src\components\FontAwesomeIcon.svelte generated by Svelte v4.2.20 */

	function create_if_block$6(ctx) {
		let svgelement;
		let updating_ref;
		let current;
		const svgelement_spread_levels = [/*result*/ ctx[2], { style: /*style*/ ctx[1] }];

		function svgelement_ref_binding(value) {
			/*svgelement_ref_binding*/ ctx[28](value);
		}

		let svgelement_props = {};

		for (let i = 0; i < svgelement_spread_levels.length; i += 1) {
			svgelement_props = assign(svgelement_props, svgelement_spread_levels[i]);
		}

		if (/*ref*/ ctx[0] !== void 0) {
			svgelement_props.ref = /*ref*/ ctx[0];
		}

		svgelement = new SvgElement({ props: svgelement_props });
		binding_callbacks.push(() => bind(svgelement, 'ref', svgelement_ref_binding));

		return {
			c() {
				create_component(svgelement.$$.fragment);
			},
			m(target, anchor) {
				mount_component(svgelement, target, anchor);
				current = true;
			},
			p(ctx, dirty) {
				const svgelement_changes = (dirty[0] & /*result, style*/ 6)
				? get_spread_update(svgelement_spread_levels, [
						dirty[0] & /*result*/ 4 && get_spread_object(/*result*/ ctx[2]),
						dirty[0] & /*style*/ 2 && { style: /*style*/ ctx[1] }
					])
				: {};

				if (!updating_ref && dirty[0] & /*ref*/ 1) {
					updating_ref = true;
					svgelement_changes.ref = /*ref*/ ctx[0];
					add_flush_callback(() => updating_ref = false);
				}

				svgelement.$set(svgelement_changes);
			},
			i(local) {
				if (current) return;
				transition_in(svgelement.$$.fragment, local);
				current = true;
			},
			o(local) {
				transition_out(svgelement.$$.fragment, local);
				current = false;
			},
			d(detaching) {
				destroy_component(svgelement, detaching);
			}
		};
	}

	function create_fragment$9(ctx) {
		let if_block_anchor;
		let current;
		let if_block = /*result*/ ctx[2] && create_if_block$6(ctx);

		return {
			c() {
				if (if_block) if_block.c();
				if_block_anchor = empty();
			},
			m(target, anchor) {
				if (if_block) if_block.m(target, anchor);
				insert(target, if_block_anchor, anchor);
				current = true;
			},
			p(ctx, dirty) {
				if (/*result*/ ctx[2]) {
					if (if_block) {
						if_block.p(ctx, dirty);

						if (dirty[0] & /*result*/ 4) {
							transition_in(if_block, 1);
						}
					} else {
						if_block = create_if_block$6(ctx);
						if_block.c();
						transition_in(if_block, 1);
						if_block.m(if_block_anchor.parentNode, if_block_anchor);
					}
				} else if (if_block) {
					group_outros();

					transition_out(if_block, 1, 1, () => {
						if_block = null;
					});

					check_outros();
				}
			},
			i(local) {
				if (current) return;
				transition_in(if_block);
				current = true;
			},
			o(local) {
				transition_out(if_block);
				current = false;
			},
			d(detaching) {
				if (detaching) {
					detach(if_block_anchor);
				}

				if (if_block) if_block.d(detaching);
			}
		};
	}

	function instance$9($$self, $$props, $$invalidate) {
		const omit_props_names = [
			"border","mask","maskId","fixedWidth","inverse","flip","icon","listItem","pull","pulse","rotation","size","spin","spinPulse","spinReverse","beat","fade","beatFade","bounce","shake","symbol","title","titleId","transform","swapOpacity","ref","style"
		];

		let $$restProps = compute_rest_props($$props, omit_props_names);
		let { border = false } = $$props;
		let { mask = null } = $$props;
		let { maskId = null } = $$props;
		let { fixedWidth = false } = $$props;
		let { inverse = false } = $$props;
		let { flip = false } = $$props;
		let { icon: icon$1 = null } = $$props;
		let { listItem = false } = $$props;
		let { pull = null } = $$props;
		let { pulse = false } = $$props;
		let { rotation = null } = $$props;
		let { size = null } = $$props;
		let { spin = false } = $$props;
		let { spinPulse = false } = $$props;
		let { spinReverse = false } = $$props;
		let { beat = false } = $$props;
		let { fade = false } = $$props;
		let { beatFade = false } = $$props;
		let { bounce = false } = $$props;
		let { shake = false } = $$props;
		let { symbol = false } = $$props;
		let { title = '' } = $$props;
		let { titleId = null } = $$props;
		let { transform = null } = $$props;
		let { swapOpacity = false } = $$props;
		let { ref = null } = $$props;
		let { style = null } = $$props;
		const iconLookup = normalizeIconArgs(icon$1);
		const classes = objectWithKey('classes', [...classList($$props), ...($$props.class || '').split(' ')]);

		const transformObj = objectWithKey('transform', typeof transform === 'string'
		? parse$1.transform(transform)
		: transform);

		const maskObj = objectWithKey('mask', normalizeIconArgs(mask));

		const renderedIcon = icon(iconLookup, {
			...classes,
			...transformObj,
			...maskObj,
			symbol,
			title,
			titleId,
			maskId
		});

		let result = null;

		if (!renderedIcon) {
			log('Could not find icon', iconLookup);
		} else {
			const { abstract } = renderedIcon;

			result = convert(
				(tag, props, children) => {
					return { tag, props, children };
				},
				abstract[0],
				$$restProps
			);
		}

		function svgelement_ref_binding(value) {
			ref = value;
			$$invalidate(0, ref);
		}

		$$self.$$set = $$new_props => {
			$$invalidate(35, $$props = assign(assign({}, $$props), exclude_internal_props($$new_props)));
			$$invalidate(34, $$restProps = compute_rest_props($$props, omit_props_names));
			if ('border' in $$new_props) $$invalidate(3, border = $$new_props.border);
			if ('mask' in $$new_props) $$invalidate(4, mask = $$new_props.mask);
			if ('maskId' in $$new_props) $$invalidate(5, maskId = $$new_props.maskId);
			if ('fixedWidth' in $$new_props) $$invalidate(6, fixedWidth = $$new_props.fixedWidth);
			if ('inverse' in $$new_props) $$invalidate(7, inverse = $$new_props.inverse);
			if ('flip' in $$new_props) $$invalidate(8, flip = $$new_props.flip);
			if ('icon' in $$new_props) $$invalidate(9, icon$1 = $$new_props.icon);
			if ('listItem' in $$new_props) $$invalidate(10, listItem = $$new_props.listItem);
			if ('pull' in $$new_props) $$invalidate(11, pull = $$new_props.pull);
			if ('pulse' in $$new_props) $$invalidate(12, pulse = $$new_props.pulse);
			if ('rotation' in $$new_props) $$invalidate(13, rotation = $$new_props.rotation);
			if ('size' in $$new_props) $$invalidate(14, size = $$new_props.size);
			if ('spin' in $$new_props) $$invalidate(15, spin = $$new_props.spin);
			if ('spinPulse' in $$new_props) $$invalidate(16, spinPulse = $$new_props.spinPulse);
			if ('spinReverse' in $$new_props) $$invalidate(17, spinReverse = $$new_props.spinReverse);
			if ('beat' in $$new_props) $$invalidate(18, beat = $$new_props.beat);
			if ('fade' in $$new_props) $$invalidate(19, fade = $$new_props.fade);
			if ('beatFade' in $$new_props) $$invalidate(20, beatFade = $$new_props.beatFade);
			if ('bounce' in $$new_props) $$invalidate(21, bounce = $$new_props.bounce);
			if ('shake' in $$new_props) $$invalidate(22, shake = $$new_props.shake);
			if ('symbol' in $$new_props) $$invalidate(23, symbol = $$new_props.symbol);
			if ('title' in $$new_props) $$invalidate(24, title = $$new_props.title);
			if ('titleId' in $$new_props) $$invalidate(25, titleId = $$new_props.titleId);
			if ('transform' in $$new_props) $$invalidate(26, transform = $$new_props.transform);
			if ('swapOpacity' in $$new_props) $$invalidate(27, swapOpacity = $$new_props.swapOpacity);
			if ('ref' in $$new_props) $$invalidate(0, ref = $$new_props.ref);
			if ('style' in $$new_props) $$invalidate(1, style = $$new_props.style);
		};

		$$props = exclude_internal_props($$props);

		return [
			ref,
			style,
			result,
			border,
			mask,
			maskId,
			fixedWidth,
			inverse,
			flip,
			icon$1,
			listItem,
			pull,
			pulse,
			rotation,
			size,
			spin,
			spinPulse,
			spinReverse,
			beat,
			fade,
			beatFade,
			bounce,
			shake,
			symbol,
			title,
			titleId,
			transform,
			swapOpacity,
			svgelement_ref_binding
		];
	}

	class FontAwesomeIcon extends SvelteComponent {
		constructor(options) {
			super();

			init(
				this,
				options,
				instance$9,
				create_fragment$9,
				safe_not_equal,
				{
					border: 3,
					mask: 4,
					maskId: 5,
					fixedWidth: 6,
					inverse: 7,
					flip: 8,
					icon: 9,
					listItem: 10,
					pull: 11,
					pulse: 12,
					rotation: 13,
					size: 14,
					spin: 15,
					spinPulse: 16,
					spinReverse: 17,
					beat: 18,
					fade: 19,
					beatFade: 20,
					bounce: 21,
					shake: 22,
					symbol: 23,
					title: 24,
					titleId: 25,
					transform: 26,
					swapOpacity: 27,
					ref: 0,
					style: 1
				},
				null,
				[-1, -1]
			);
		}
	}

	/*!
	 * Font Awesome Free 7.1.0 by @fontawesome - https://fontawesome.com
	 * License - https://fontawesome.com/license/free (Icons: CC BY 4.0, Fonts: SIL OFL 1.1, Code: MIT License)
	 * Copyright 2025 Fonticons, Inc.
	 */
	var faBan = {
	  prefix: 'fas',
	  iconName: 'ban',
	  icon: [512, 512, [128683, "cancel"], "f05e", "M367.2 412.5L99.5 144.8c-22.4 31.4-35.5 69.8-35.5 111.2 0 106 86 192 192 192 41.5 0 79.9-13.1 111.2-35.5zm45.3-45.3c22.4-31.4 35.5-69.8 35.5-111.2 0-106-86-192-192-192-41.5 0-79.9 13.1-111.2 35.5L412.5 367.2zM0 256a256 256 0 1 1 512 0 256 256 0 1 1 -512 0z"]
	};
	var faFloppyDisk = {
	  prefix: 'fas',
	  iconName: 'floppy-disk',
	  icon: [448, 512, [128190, 128426, "save"], "f0c7", "M64 32C28.7 32 0 60.7 0 96L0 416c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-242.7c0-17-6.7-33.3-18.7-45.3L352 50.7C340 38.7 323.7 32 306.7 32L64 32zm32 96c0-17.7 14.3-32 32-32l160 0c17.7 0 32 14.3 32 32l0 64c0 17.7-14.3 32-32 32l-160 0c-17.7 0-32-14.3-32-32l0-64zM224 288a64 64 0 1 1 0 128 64 64 0 1 1 0-128z"]
	};
	var faSave = faFloppyDisk;
	var faEye = {
	  prefix: 'fas',
	  iconName: 'eye',
	  icon: [576, 512, [128065], "f06e", "M288 32c-80.8 0-145.5 36.8-192.6 80.6-46.8 43.5-78.1 95.4-93 131.1-3.3 7.9-3.3 16.7 0 24.6 14.9 35.7 46.2 87.7 93 131.1 47.1 43.7 111.8 80.6 192.6 80.6s145.5-36.8 192.6-80.6c46.8-43.5 78.1-95.4 93-131.1 3.3-7.9 3.3-16.7 0-24.6-14.9-35.7-46.2-87.7-93-131.1-47.1-43.7-111.8-80.6-192.6-80.6zM144 256a144 144 0 1 1 288 0 144 144 0 1 1 -288 0zm144-64c0 35.3-28.7 64-64 64-11.5 0-22.3-3-31.7-8.4-1 10.9-.1 22.1 2.9 33.2 13.7 51.2 66.4 81.6 117.6 67.9s81.6-66.4 67.9-117.6c-12.2-45.7-55.5-74.8-101.1-70.8 5.3 9.3 8.4 20.1 8.4 31.7z"]
	};
	var faPenToSquare = {
	  prefix: 'fas',
	  iconName: 'pen-to-square',
	  icon: [512, 512, ["edit"], "f044", "M471.6 21.7c-21.9-21.9-57.3-21.9-79.2 0L368 46.1 465.9 144 490.3 119.6c21.9-21.9 21.9-57.3 0-79.2L471.6 21.7zm-299.2 220c-6.1 6.1-10.8 13.6-13.5 21.9l-29.6 88.8c-2.9 8.6-.6 18.1 5.8 24.6s15.9 8.7 24.6 5.8l88.8-29.6c8.2-2.7 15.7-7.4 21.9-13.5L432 177.9 334.1 80 172.4 241.7zM96 64C43 64 0 107 0 160L0 416c0 53 43 96 96 96l256 0c53 0 96-43 96-96l0-96c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 96c0 17.7-14.3 32-32 32L96 448c-17.7 0-32-14.3-32-32l0-256c0-17.7 14.3-32 32-32l96 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L96 64z"]
	};
	var faEdit = faPenToSquare;
	var faUsers = {
	  prefix: 'fas',
	  iconName: 'users',
	  icon: [640, 512, [], "f0c0", "M320 16a104 104 0 1 1 0 208 104 104 0 1 1 0-208zM96 88a72 72 0 1 1 0 144 72 72 0 1 1 0-144zM0 416c0-70.7 57.3-128 128-128 12.8 0 25.2 1.9 36.9 5.4-32.9 36.8-52.9 85.4-52.9 138.6l0 16c0 11.4 2.4 22.2 6.7 32L32 480c-17.7 0-32-14.3-32-32l0-32zm521.3 64c4.3-9.8 6.7-20.6 6.7-32l0-16c0-53.2-20-101.8-52.9-138.6 11.7-3.5 24.1-5.4 36.9-5.4 70.7 0 128 57.3 128 128l0 32c0 17.7-14.3 32-32 32l-86.7 0zM472 160a72 72 0 1 1 144 0 72 72 0 1 1 -144 0zM160 432c0-88.4 71.6-160 160-160s160 71.6 160 160l0 16c0 17.7-14.3 32-32 32l-256 0c-17.7 0-32-14.3-32-32l0-16z"]
	};
	var faGear = {
	  prefix: 'fas',
	  iconName: 'gear',
	  icon: [512, 512, [9881, "cog"], "f013", "M195.1 9.5C198.1-5.3 211.2-16 226.4-16l59.8 0c15.2 0 28.3 10.7 31.3 25.5L332 79.5c14.1 6 27.3 13.7 39.3 22.8l67.8-22.5c14.4-4.8 30.2 1.2 37.8 14.4l29.9 51.8c7.6 13.2 4.9 29.8-6.5 39.9L447 233.3c.9 7.4 1.3 15 1.3 22.7s-.5 15.3-1.3 22.7l53.4 47.5c11.4 10.1 14 26.8 6.5 39.9l-29.9 51.8c-7.6 13.1-23.4 19.2-37.8 14.4l-67.8-22.5c-12.1 9.1-25.3 16.7-39.3 22.8l-14.4 69.9c-3.1 14.9-16.2 25.5-31.3 25.5l-59.8 0c-15.2 0-28.3-10.7-31.3-25.5l-14.4-69.9c-14.1-6-27.2-13.7-39.3-22.8L73.5 432.3c-14.4 4.8-30.2-1.2-37.8-14.4L5.8 366.1c-7.6-13.2-4.9-29.8 6.5-39.9l53.4-47.5c-.9-7.4-1.3-15-1.3-22.7s.5-15.3 1.3-22.7L12.3 185.8c-11.4-10.1-14-26.8-6.5-39.9L35.7 94.1c7.6-13.2 23.4-19.2 37.8-14.4l67.8 22.5c12.1-9.1 25.3-16.7 39.3-22.8L195.1 9.5zM256.3 336a80 80 0 1 0 -.6-160 80 80 0 1 0 .6 160z"]
	};
	var faCheck = {
	  prefix: 'fas',
	  iconName: 'check',
	  icon: [448, 512, [10003, 10004], "f00c", "M434.8 70.1c14.3 10.4 17.5 30.4 7.1 44.7l-256 352c-5.5 7.6-14 12.3-23.4 13.1s-18.5-2.7-25.1-9.3l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l101.5 101.5 234-321.7c10.4-14.3 30.4-17.5 44.7-7.1z"]
	};
	var faHouse = {
	  prefix: 'fas',
	  iconName: 'house',
	  icon: [512, 512, [127968, 63498, 63500, "home", "home-alt", "home-lg-alt"], "f015", "M277.8 8.6c-12.3-11.4-31.3-11.4-43.5 0l-224 208c-9.6 9-12.8 22.9-8 35.1S18.8 272 32 272l16 0 0 176c0 35.3 28.7 64 64 64l288 0c35.3 0 64-28.7 64-64l0-176 16 0c13.2 0 25-8.1 29.8-20.3s1.6-26.2-8-35.1l-224-208zM240 320l32 0c26.5 0 48 21.5 48 48l0 96-128 0 0-96c0-26.5 21.5-48 48-48z"]
	};
	var faArrowLeft = {
	  prefix: 'fas',
	  iconName: 'arrow-left',
	  icon: [512, 512, [8592], "f060", "M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L109.3 288 480 288c17.7 0 32-14.3 32-32s-14.3-32-32-32l-370.7 0 105.4-105.4c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160z"]
	};
	var faPlus = {
	  prefix: 'fas',
	  iconName: 'plus',
	  icon: [448, 512, [10133, 61543, "add"], "2b", "M256 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 160-160 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l160 0 0 160c0 17.7 14.3 32 32 32s32-14.3 32-32l0-160 160 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-160 0 0-160z"]
	};
	var faUserGraduate = {
	  prefix: 'fas',
	  iconName: 'user-graduate',
	  icon: [448, 512, [], "f501", "M241.3-13c-11.4-2.3-23.1-2.3-34.5 0L19.3 24.5C8.1 26.7 0 36.6 0 48 0 58.3 6.5 67.3 16 70.6L16 144 .3 222.6c-.2 .9-.3 1.9-.3 2.9 0 8 6.5 14.6 14.6 14.6l34.9 0c8 0 14.6-6.5 14.6-14.6 0-1-.1-1.9-.3-2.9L48 144 48 77.3 96 86.9 96 144c0 70.7 57.3 128 128 128s128-57.3 128-128l0-57.1 76.7-15.3C439.9 69.3 448 59.4 448 48s-8.1-21.3-19.3-23.5L241.3-13zM224 224c-44.2 0-80-35.8-80-80l160 0c0 44.2-35.8 80-80 80zM120.1 320.1C58.7 348.3 16 410.3 16 482.3 16 498.7 29.3 512 45.7 512l154.3 0 0-146-57.4-43c-6.5-4.9-15.2-6.2-22.6-2.8zM248 512l154.3 0c16.4 0 29.7-13.3 29.7-29.7 0-72-42.7-134-104.1-162.1-7.4-3.4-16.1-2.1-22.6 2.8l-57.4 43 0 146z"]
	};

	/* renderer\components\Sidebar.svelte generated by Svelte v4.2.20 */

	function get_each_context$2(ctx, list, i) {
		const child_ctx = ctx.slice();
		child_ctx[6] = list[i];
		return child_ctx;
	}

	// (38:6) {#each menuItems as item}
	function create_each_block$2(ctx) {
		let li;
		let button;
		let fontawesomeicon;
		let t0;
		let span;
		let t2;
		let current;
		let mounted;
		let dispose;

		fontawesomeicon = new FontAwesomeIcon({
				props: {
					icon: /*item*/ ctx[6].icon,
					class: "icon"
				}
			});

		function click_handler() {
			return /*click_handler*/ ctx[4](/*item*/ ctx[6]);
		}

		return {
			c() {
				li = element("li");
				button = element("button");
				create_component(fontawesomeicon.$$.fragment);
				t0 = space();
				span = element("span");
				span.textContent = `${/*item*/ ctx[6].name}`;
				t2 = space();
				attr(span, "class", "label svelte-2npze5");
				attr(button, "type", "button");
				attr(button, "class", "svelte-2npze5");
				toggle_class(button, "active", /*item*/ ctx[6].name === /*activePage*/ ctx[1]);
				attr(li, "class", "svelte-2npze5");
			},
			m(target, anchor) {
				insert(target, li, anchor);
				append(li, button);
				mount_component(fontawesomeicon, button, null);
				append(button, t0);
				append(button, span);
				append(li, t2);
				current = true;

				if (!mounted) {
					dispose = listen(button, "click", click_handler);
					mounted = true;
				}
			},
			p(new_ctx, dirty) {
				ctx = new_ctx;

				if (!current || dirty & /*menuItems, activePage*/ 6) {
					toggle_class(button, "active", /*item*/ ctx[6].name === /*activePage*/ ctx[1]);
				}
			},
			i(local) {
				if (current) return;
				transition_in(fontawesomeicon.$$.fragment, local);
				current = true;
			},
			o(local) {
				transition_out(fontawesomeicon.$$.fragment, local);
				current = false;
			},
			d(detaching) {
				if (detaching) {
					detach(li);
				}

				destroy_component(fontawesomeicon);
				mounted = false;
				dispose();
			}
		};
	}

	function create_fragment$8(ctx) {
		let aside;
		let div;
		let t;
		let nav;
		let ul;
		let current;
		let each_value = ensure_array_like(/*menuItems*/ ctx[2]);
		let each_blocks = [];

		for (let i = 0; i < each_value.length; i += 1) {
			each_blocks[i] = create_each_block$2(get_each_context$2(ctx, each_value, i));
		}

		const out = i => transition_out(each_blocks[i], 1, 1, () => {
			each_blocks[i] = null;
		});

		return {
			c() {
				aside = element("aside");
				div = element("div");
				div.innerHTML = `<img src="./assets/top_logo.png" alt="Mbowa Admin" class="logo svelte-2npze5"/>`;
				t = space();
				nav = element("nav");
				ul = element("ul");

				for (let i = 0; i < each_blocks.length; i += 1) {
					each_blocks[i].c();
				}

				attr(div, "class", "logo-wrapper svelte-2npze5");
				attr(ul, "class", "svelte-2npze5");
				attr(nav, "class", "sidebar-nav svelte-2npze5");
				attr(aside, "class", "sidebar svelte-2npze5");
				toggle_class(aside, "open", /*open*/ ctx[0]);
			},
			m(target, anchor) {
				insert(target, aside, anchor);
				append(aside, div);
				append(aside, t);
				append(aside, nav);
				append(nav, ul);

				for (let i = 0; i < each_blocks.length; i += 1) {
					if (each_blocks[i]) {
						each_blocks[i].m(ul, null);
					}
				}

				current = true;
			},
			p(ctx, [dirty]) {
				if (dirty & /*menuItems, activePage, selectPage*/ 14) {
					each_value = ensure_array_like(/*menuItems*/ ctx[2]);
					let i;

					for (i = 0; i < each_value.length; i += 1) {
						const child_ctx = get_each_context$2(ctx, each_value, i);

						if (each_blocks[i]) {
							each_blocks[i].p(child_ctx, dirty);
							transition_in(each_blocks[i], 1);
						} else {
							each_blocks[i] = create_each_block$2(child_ctx);
							each_blocks[i].c();
							transition_in(each_blocks[i], 1);
							each_blocks[i].m(ul, null);
						}
					}

					group_outros();

					for (i = each_value.length; i < each_blocks.length; i += 1) {
						out(i);
					}

					check_outros();
				}

				if (!current || dirty & /*open*/ 1) {
					toggle_class(aside, "open", /*open*/ ctx[0]);
				}
			},
			i(local) {
				if (current) return;

				for (let i = 0; i < each_value.length; i += 1) {
					transition_in(each_blocks[i]);
				}

				current = true;
			},
			o(local) {
				each_blocks = each_blocks.filter(Boolean);

				for (let i = 0; i < each_blocks.length; i += 1) {
					transition_out(each_blocks[i]);
				}

				current = false;
			},
			d(detaching) {
				if (detaching) {
					detach(aside);
				}

				destroy_each(each_blocks, detaching);
			}
		};
	}

	function instance$8($$self, $$props, $$invalidate) {
		let { open = false } = $$props;

		// Local active page
		let activePage = "Dashboard";

		const dispatch = createEventDispatcher();

		const menuItems = [
			{ name: "Dashboard", icon: faHouse },
			{ name: "Students", icon: faUserGraduate },
			{ name: "Users", icon: faUsers },
			{ name: "Settings", icon: faGear }
		];

		function selectPage(itemName) {
			$$invalidate(1, activePage = itemName); // ✅ update locally
			dispatch("itemClick", itemName); // send event to parent
		}

		const click_handler = item => selectPage(item.name);

		$$self.$$set = $$props => {
			if ('open' in $$props) $$invalidate(0, open = $$props.open);
		};

		return [open, activePage, menuItems, selectPage, click_handler];
	}

	class Sidebar extends SvelteComponent {
		constructor(options) {
			super();
			init(this, options, instance$8, create_fragment$8, safe_not_equal, { open: 0 });
		}
	}

	/* renderer\components\Layout.svelte generated by Svelte v4.2.20 */

	function create_fragment$7(ctx) {
		let div3;
		let sidebar;
		let t0;
		let main;
		let div1;
		let div0;
		let t1;
		let button;
		let t3;
		let div2;
		let current;
		let mounted;
		let dispose;

		sidebar = new Sidebar({
				props: {
					activePage: /*activePage*/ ctx[0],
					open: true
				}
			});

		sidebar.$on("itemClick", /*changePage*/ ctx[2]);
		const default_slot_template = /*#slots*/ ctx[6].default;
		const default_slot = create_slot(default_slot_template, ctx, /*$$scope*/ ctx[5], null);

		return {
			c() {
				div3 = element("div");
				create_component(sidebar.$$.fragment);
				t0 = space();
				main = element("main");
				div1 = element("div");
				div0 = element("div");
				t1 = space();
				button = element("button");
				button.textContent = "Logout";
				t3 = space();
				div2 = element("div");
				if (default_slot) default_slot.c();
				attr(div0, "class", "nav-spacer");
				attr(button, "class", "logout svelte-1wbfz3q");
				attr(div1, "class", "navbar svelte-1wbfz3q");
				attr(div2, "class", "page svelte-1wbfz3q");
				attr(main, "class", "content svelte-1wbfz3q");
				attr(div3, "class", "layout svelte-1wbfz3q");
			},
			m(target, anchor) {
				insert(target, div3, anchor);
				mount_component(sidebar, div3, null);
				append(div3, t0);
				append(div3, main);
				append(main, div1);
				append(div1, div0);
				append(div1, t1);
				append(div1, button);
				append(main, t3);
				append(main, div2);

				if (default_slot) {
					default_slot.m(div2, null);
				}

				current = true;

				if (!mounted) {
					dispose = listen(button, "click", /*logout*/ ctx[1]);
					mounted = true;
				}
			},
			p(ctx, [dirty]) {
				const sidebar_changes = {};
				if (dirty & /*activePage*/ 1) sidebar_changes.activePage = /*activePage*/ ctx[0];
				sidebar.$set(sidebar_changes);

				if (default_slot) {
					if (default_slot.p && (!current || dirty & /*$$scope*/ 32)) {
						update_slot_base(
							default_slot,
							default_slot_template,
							ctx,
							/*$$scope*/ ctx[5],
							!current
							? get_all_dirty_from_scope(/*$$scope*/ ctx[5])
							: get_slot_changes(default_slot_template, /*$$scope*/ ctx[5], dirty, null),
							null
						);
					}
				}
			},
			i(local) {
				if (current) return;
				transition_in(sidebar.$$.fragment, local);
				transition_in(default_slot, local);
				current = true;
			},
			o(local) {
				transition_out(sidebar.$$.fragment, local);
				transition_out(default_slot, local);
				current = false;
			},
			d(detaching) {
				if (detaching) {
					detach(div3);
				}

				destroy_component(sidebar);
				if (default_slot) default_slot.d(detaching);
				mounted = false;
				dispose();
			}
		};
	}

	function instance$7($$self, $$props, $$invalidate) {
		let { $$slots: slots = {}, $$scope } = $$props;
		let { user } = $$props;
		let { activePage } = $$props;
		let { goTo } = $$props;
		const dispatch = createEventDispatcher();

		// Trigger logout in App.svelte
		function logout() {
			dispatch("logout");
		}

		// Called when Sidebar emits itemClick
		function changePage(event) {
			goTo(event.detail); // Tell App.svelte to switch page
		}

		$$self.$$set = $$props => {
			if ('user' in $$props) $$invalidate(3, user = $$props.user);
			if ('activePage' in $$props) $$invalidate(0, activePage = $$props.activePage);
			if ('goTo' in $$props) $$invalidate(4, goTo = $$props.goTo);
			if ('$$scope' in $$props) $$invalidate(5, $$scope = $$props.$$scope);
		};

		return [activePage, logout, changePage, user, goTo, $$scope, slots];
	}

	class Layout extends SvelteComponent {
		constructor(options) {
			super();
			init(this, options, instance$7, create_fragment$7, safe_not_equal, { user: 3, activePage: 0, goTo: 4 });
		}
	}

	/* renderer\pages\Dashboard.svelte generated by Svelte v4.2.20 */

	function create_fragment$6(ctx) {
		let div;
		let h1;
		let t1;
		let p;
		let t2;
		let t3_value = /*user*/ ctx[0].username + "";
		let t3;

		return {
			c() {
				div = element("div");
				h1 = element("h1");
				h1.textContent = "Dashboard";
				t1 = space();
				p = element("p");
				t2 = text("Welcome, ");
				t3 = text(t3_value);
				attr(h1, "class", "svelte-1cm2l8m");
				attr(p, "class", "svelte-1cm2l8m");
				attr(div, "class", "dashboard-page svelte-1cm2l8m");
			},
			m(target, anchor) {
				insert(target, div, anchor);
				append(div, h1);
				append(div, t1);
				append(div, p);
				append(p, t2);
				append(p, t3);
			},
			p(ctx, [dirty]) {
				if (dirty & /*user*/ 1 && t3_value !== (t3_value = /*user*/ ctx[0].username + "")) set_data(t3, t3_value);
			},
			i: noop$3,
			o: noop$3,
			d(detaching) {
				if (detaching) {
					detach(div);
				}
			}
		};
	}

	function instance$6($$self, $$props, $$invalidate) {
		let { user } = $$props;

		$$self.$$set = $$props => {
			if ('user' in $$props) $$invalidate(0, user = $$props.user);
		};

		return [user];
	}

	class Dashboard extends SvelteComponent {
		constructor(options) {
			super();
			init(this, options, instance$6, create_fragment$6, safe_not_equal, { user: 0 });
		}
	}

	/* renderer\pages\Students.svelte generated by Svelte v4.2.20 */

	function get_each_context$1(ctx, list, i) {
		const child_ctx = ctx.slice();
		child_ctx[13] = list[i];
		return child_ctx;
	}

	// (72:2) {#if message}
	function create_if_block_2$2(ctx) {
		let div;
		let t;

		return {
			c() {
				div = element("div");
				t = text(/*message*/ ctx[3]);
				attr(div, "class", "message success svelte-1r2gzdi");
			},
			m(target, anchor) {
				insert(target, div, anchor);
				append(div, t);
			},
			p(ctx, dirty) {
				if (dirty & /*message*/ 8) set_data(t, /*message*/ ctx[3]);
			},
			d(detaching) {
				if (detaching) {
					detach(div);
				}
			}
		};
	}

	// (80:2) {:else}
	function create_else_block$4(ctx) {
		let div;
		let table;
		let thead;
		let t9;
		let tbody;
		let each_blocks = [];
		let each_1_lookup = new Map();
		let current;
		let each_value = ensure_array_like(/*students*/ ctx[1]);
		const get_key = ctx => /*student*/ ctx[13].id;

		for (let i = 0; i < each_value.length; i += 1) {
			let child_ctx = get_each_context$1(ctx, each_value, i);
			let key = get_key(child_ctx);
			each_1_lookup.set(key, each_blocks[i] = create_each_block$1(key, child_ctx));
		}

		return {
			c() {
				div = element("div");
				table = element("table");
				thead = element("thead");
				thead.innerHTML = `<tr><th class="svelte-1r2gzdi">Student No</th> <th class="svelte-1r2gzdi">First Name</th> <th class="svelte-1r2gzdi">Surname</th> <th class="svelte-1r2gzdi">Email</th> <th class="svelte-1r2gzdi">Actions</th></tr>`;
				t9 = space();
				tbody = element("tbody");

				for (let i = 0; i < each_blocks.length; i += 1) {
					each_blocks[i].c();
				}

				attr(thead, "class", "svelte-1r2gzdi");
				attr(tbody, "class", "svelte-1r2gzdi");
				attr(table, "class", "svelte-1r2gzdi");
				attr(div, "class", "table-container svelte-1r2gzdi");
			},
			m(target, anchor) {
				insert(target, div, anchor);
				append(div, table);
				append(table, thead);
				append(table, t9);
				append(table, tbody);

				for (let i = 0; i < each_blocks.length; i += 1) {
					if (each_blocks[i]) {
						each_blocks[i].m(tbody, null);
					}
				}

				current = true;
			},
			p(ctx, dirty) {
				if (dirty & /*handleDeactivate, students, handleEdit, handleView*/ 114) {
					each_value = ensure_array_like(/*students*/ ctx[1]);
					group_outros();
					each_blocks = update_keyed_each(each_blocks, dirty, get_key, 1, ctx, each_value, each_1_lookup, tbody, outro_and_destroy_block, create_each_block$1, null, get_each_context$1);
					check_outros();
				}
			},
			i(local) {
				if (current) return;

				for (let i = 0; i < each_value.length; i += 1) {
					transition_in(each_blocks[i]);
				}

				current = true;
			},
			o(local) {
				for (let i = 0; i < each_blocks.length; i += 1) {
					transition_out(each_blocks[i]);
				}

				current = false;
			},
			d(detaching) {
				if (detaching) {
					detach(div);
				}

				for (let i = 0; i < each_blocks.length; i += 1) {
					each_blocks[i].d();
				}
			}
		};
	}

	// (78:34) 
	function create_if_block_1$4(ctx) {
		let p;

		return {
			c() {
				p = element("p");
				p.textContent = "No students found.";
				attr(p, "class", "empty svelte-1r2gzdi");
			},
			m(target, anchor) {
				insert(target, p, anchor);
			},
			p: noop$3,
			i: noop$3,
			o: noop$3,
			d(detaching) {
				if (detaching) {
					detach(p);
				}
			}
		};
	}

	// (76:2) {#if loading}
	function create_if_block$5(ctx) {
		let p;

		return {
			c() {
				p = element("p");
				p.textContent = "Loading students…";
				attr(p, "class", "loading svelte-1r2gzdi");
			},
			m(target, anchor) {
				insert(target, p, anchor);
			},
			p: noop$3,
			i: noop$3,
			o: noop$3,
			d(detaching) {
				if (detaching) {
					detach(p);
				}
			}
		};
	}

	// (93:10) {#each students as student (student.id)}
	function create_each_block$1(key_1, ctx) {
		let tr;
		let td0;
		let t0_value = (/*student*/ ctx[13].student_number || "—") + "";
		let t0;
		let t1;
		let td1;
		let t2_value = (/*student*/ ctx[13].name || "—") + "";
		let t2;
		let t3;
		let td2;
		let t4_value = (/*student*/ ctx[13].surname || "—") + "";
		let t4;
		let t5;
		let td3;
		let t6_value = (/*student*/ ctx[13].email || "—") + "";
		let t6;
		let t7;
		let td4;
		let button0;
		let fontawesomeicon0;
		let t8;
		let t9;
		let button1;
		let fontawesomeicon1;
		let t10;
		let t11;
		let button2;
		let fontawesomeicon2;
		let t12;
		let t13;
		let current;
		let mounted;
		let dispose;
		fontawesomeicon0 = new FontAwesomeIcon({ props: { icon: faEye } });

		function click_handler_2() {
			return /*click_handler_2*/ ctx[9](/*student*/ ctx[13]);
		}

		fontawesomeicon1 = new FontAwesomeIcon({ props: { icon: faEdit } });

		function click_handler_3() {
			return /*click_handler_3*/ ctx[10](/*student*/ ctx[13]);
		}

		fontawesomeicon2 = new FontAwesomeIcon({ props: { icon: faBan } });

		function click_handler_4() {
			return /*click_handler_4*/ ctx[11](/*student*/ ctx[13]);
		}

		return {
			key: key_1,
			first: null,
			c() {
				tr = element("tr");
				td0 = element("td");
				t0 = text(t0_value);
				t1 = space();
				td1 = element("td");
				t2 = text(t2_value);
				t3 = space();
				td2 = element("td");
				t4 = text(t4_value);
				t5 = space();
				td3 = element("td");
				t6 = text(t6_value);
				t7 = space();
				td4 = element("td");
				button0 = element("button");
				create_component(fontawesomeicon0.$$.fragment);
				t8 = text(" View");
				t9 = space();
				button1 = element("button");
				create_component(fontawesomeicon1.$$.fragment);
				t10 = text(" Edit");
				t11 = space();
				button2 = element("button");
				create_component(fontawesomeicon2.$$.fragment);
				t12 = text(" Remove");
				t13 = space();
				attr(td0, "class", "svelte-1r2gzdi");
				attr(td1, "class", "svelte-1r2gzdi");
				attr(td2, "class", "svelte-1r2gzdi");
				attr(td3, "class", "svelte-1r2gzdi");
				attr(button0, "class", "action view svelte-1r2gzdi");
				attr(button0, "title", "View");
				attr(button1, "class", "action edit svelte-1r2gzdi");
				attr(button1, "title", "Edit");
				attr(button2, "class", "action delete svelte-1r2gzdi");
				attr(button2, "title", "Deactivate");
				attr(td4, "class", "actions svelte-1r2gzdi");
				attr(tr, "class", "svelte-1r2gzdi");
				this.first = tr;
			},
			m(target, anchor) {
				insert(target, tr, anchor);
				append(tr, td0);
				append(td0, t0);
				append(tr, t1);
				append(tr, td1);
				append(td1, t2);
				append(tr, t3);
				append(tr, td2);
				append(td2, t4);
				append(tr, t5);
				append(tr, td3);
				append(td3, t6);
				append(tr, t7);
				append(tr, td4);
				append(td4, button0);
				mount_component(fontawesomeicon0, button0, null);
				append(button0, t8);
				append(td4, t9);
				append(td4, button1);
				mount_component(fontawesomeicon1, button1, null);
				append(button1, t10);
				append(td4, t11);
				append(td4, button2);
				mount_component(fontawesomeicon2, button2, null);
				append(button2, t12);
				append(tr, t13);
				current = true;

				if (!mounted) {
					dispose = [
						listen(button0, "click", click_handler_2),
						listen(button1, "click", click_handler_3),
						listen(button2, "click", click_handler_4)
					];

					mounted = true;
				}
			},
			p(new_ctx, dirty) {
				ctx = new_ctx;
				if ((!current || dirty & /*students*/ 2) && t0_value !== (t0_value = (/*student*/ ctx[13].student_number || "—") + "")) set_data(t0, t0_value);
				if ((!current || dirty & /*students*/ 2) && t2_value !== (t2_value = (/*student*/ ctx[13].name || "—") + "")) set_data(t2, t2_value);
				if ((!current || dirty & /*students*/ 2) && t4_value !== (t4_value = (/*student*/ ctx[13].surname || "—") + "")) set_data(t4, t4_value);
				if ((!current || dirty & /*students*/ 2) && t6_value !== (t6_value = (/*student*/ ctx[13].email || "—") + "")) set_data(t6, t6_value);
			},
			i(local) {
				if (current) return;
				transition_in(fontawesomeicon0.$$.fragment, local);
				transition_in(fontawesomeicon1.$$.fragment, local);
				transition_in(fontawesomeicon2.$$.fragment, local);
				current = true;
			},
			o(local) {
				transition_out(fontawesomeicon0.$$.fragment, local);
				transition_out(fontawesomeicon1.$$.fragment, local);
				transition_out(fontawesomeicon2.$$.fragment, local);
				current = false;
			},
			d(detaching) {
				if (detaching) {
					detach(tr);
				}

				destroy_component(fontawesomeicon0);
				destroy_component(fontawesomeicon1);
				destroy_component(fontawesomeicon2);
				mounted = false;
				run_all(dispose);
			}
		};
	}

	function create_fragment$5(ctx) {
		let div3;
		let div0;
		let t1;
		let div2;
		let div1;
		let button0;
		let fontawesomeicon;
		let t2;
		let t3;
		let button1;
		let t5;
		let t6;
		let current_block_type_index;
		let if_block1;
		let current;
		let mounted;
		let dispose;
		fontawesomeicon = new FontAwesomeIcon({ props: { icon: faPlus } });
		let if_block0 = /*message*/ ctx[3] && create_if_block_2$2(ctx);
		const if_block_creators = [create_if_block$5, create_if_block_1$4, create_else_block$4];
		const if_blocks = [];

		function select_block_type(ctx, dirty) {
			if (/*loading*/ ctx[2]) return 0;
			if (/*students*/ ctx[1].length === 0) return 1;
			return 2;
		}

		current_block_type_index = select_block_type(ctx);
		if_block1 = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);

		return {
			c() {
				div3 = element("div");
				div0 = element("div");
				div0.innerHTML = `<h2 class="svelte-1r2gzdi">Students</h2>`;
				t1 = space();
				div2 = element("div");
				div1 = element("div");
				button0 = element("button");
				create_component(fontawesomeicon.$$.fragment);
				t2 = text(" Add Student");
				t3 = space();
				button1 = element("button");
				button1.textContent = "View Deactivated";
				t5 = space();
				if (if_block0) if_block0.c();
				t6 = space();
				if_block1.c();
				attr(div0, "class", "header-container svelte-1r2gzdi");
				attr(button0, "class", "btn primary svelte-1r2gzdi");
				attr(button1, "class", "btn secondary svelte-1r2gzdi");
				attr(div1, "class", "actions svelte-1r2gzdi");
				attr(div2, "class", "actions-wrapper svelte-1r2gzdi");
				attr(div3, "class", "student-page svelte-1r2gzdi");
			},
			m(target, anchor) {
				insert(target, div3, anchor);
				append(div3, div0);
				append(div3, t1);
				append(div3, div2);
				append(div2, div1);
				append(div1, button0);
				mount_component(fontawesomeicon, button0, null);
				append(button0, t2);
				append(div1, t3);
				append(div1, button1);
				append(div3, t5);
				if (if_block0) if_block0.m(div3, null);
				append(div3, t6);
				if_blocks[current_block_type_index].m(div3, null);
				current = true;

				if (!mounted) {
					dispose = [
						listen(button0, "click", /*click_handler*/ ctx[7]),
						listen(button1, "click", /*click_handler_1*/ ctx[8])
					];

					mounted = true;
				}
			},
			p(ctx, [dirty]) {
				if (/*message*/ ctx[3]) {
					if (if_block0) {
						if_block0.p(ctx, dirty);
					} else {
						if_block0 = create_if_block_2$2(ctx);
						if_block0.c();
						if_block0.m(div3, t6);
					}
				} else if (if_block0) {
					if_block0.d(1);
					if_block0 = null;
				}

				let previous_block_index = current_block_type_index;
				current_block_type_index = select_block_type(ctx);

				if (current_block_type_index === previous_block_index) {
					if_blocks[current_block_type_index].p(ctx, dirty);
				} else {
					group_outros();

					transition_out(if_blocks[previous_block_index], 1, 1, () => {
						if_blocks[previous_block_index] = null;
					});

					check_outros();
					if_block1 = if_blocks[current_block_type_index];

					if (!if_block1) {
						if_block1 = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);
						if_block1.c();
					} else {
						if_block1.p(ctx, dirty);
					}

					transition_in(if_block1, 1);
					if_block1.m(div3, null);
				}
			},
			i(local) {
				if (current) return;
				transition_in(fontawesomeicon.$$.fragment, local);
				transition_in(if_block1);
				current = true;
			},
			o(local) {
				transition_out(fontawesomeicon.$$.fragment, local);
				transition_out(if_block1);
				current = false;
			},
			d(detaching) {
				if (detaching) {
					detach(div3);
				}

				destroy_component(fontawesomeicon);
				if (if_block0) if_block0.d();
				if_blocks[current_block_type_index].d();
				mounted = false;
				run_all(dispose);
			}
		};
	}

	function instance$5($$self, $$props, $$invalidate) {
		let { goTo } = $$props;
		let students = [];
		let loading = true;
		let message = "";

		async function loadStudents() {
			try {
				$$invalidate(1, students = await window.api.getStudents());
			} catch(err) {
				console.error("Failed to load students:", err);
			} finally {
				$$invalidate(2, loading = false);
			}
		}

		onMount(loadStudents);

		function handleEdit(student) {
			goTo("EditStudent", { id: student.id });
		}

		function handleView(student) {
			goTo("StudentDetail", { id: student.id });
		}

		async function handleDeactivate(student) {
			if (!confirm(`Deactivate ${student.name} ${student.surname}?`)) return;

			try {
				await window.api.deactivateStudent(student.id);
				$$invalidate(1, students = students.filter(s => s.id !== student.id));
				$$invalidate(3, message = "Student deactivated successfully");
				setTimeout(() => $$invalidate(3, message = ""), 3000);
			} catch(err) {
				console.error("Failed to deactivate student:", err);
			}
		}

		const click_handler = () => goTo("AddStudent");
		const click_handler_1 = () => goTo("DeactivatedStudents");
		const click_handler_2 = student => handleView(student);
		const click_handler_3 = student => handleEdit(student);
		const click_handler_4 = student => handleDeactivate(student);

		$$self.$$set = $$props => {
			if ('goTo' in $$props) $$invalidate(0, goTo = $$props.goTo);
		};

		return [
			goTo,
			students,
			loading,
			message,
			handleEdit,
			handleView,
			handleDeactivate,
			click_handler,
			click_handler_1,
			click_handler_2,
			click_handler_3,
			click_handler_4
		];
	}

	class Students extends SvelteComponent {
		constructor(options) {
			super();
			init(this, options, instance$5, create_fragment$5, safe_not_equal, { goTo: 0 });
		}
	}

	/* renderer\pages\AddStudent.svelte generated by Svelte v4.2.20 */

	function create_if_block$4(ctx) {
		let p;
		let t;

		return {
			c() {
				p = element("p");
				t = text(/*error*/ ctx[35]);
				attr(p, "class", "hint svelte-1cc0da5");
			},
			m(target, anchor) {
				insert(target, p, anchor);
				append(p, t);
			},
			p(ctx, dirty) {
				if (dirty[1] & /*error*/ 16) set_data(t, /*error*/ ctx[35]);
			},
			d(detaching) {
				if (detaching) {
					detach(p);
				}
			}
		};
	}

	function create_fragment$4(ctx) {
		let div39;
		let h1;
		let t1;
		let button0;
		let fontawesomeicon0;
		let t2;
		let t3;
		let t4;
		let form;
		let section0;
		let h20;
		let t6;
		let div12;
		let div0;
		let label0;
		let t8;
		let input0;
		let t9;
		let div1;
		let label1;
		let t11;
		let select0;
		let option0;
		let option1;
		let option2;
		let option3;
		let t16;
		let div2;
		let label2;
		let t18;
		let input1;
		let t19;
		let div3;
		let label3;
		let t21;
		let input2;
		let t22;
		let div4;
		let label4;
		let t24;
		let input3;
		let t25;
		let div5;
		let label5;
		let t28;
		let input4;
		let t29;
		let div6;
		let label6;
		let t31;
		let select1;
		let option4;
		let option5;
		let option6;
		let option7;
		let t36;
		let div7;
		let label7;
		let t38;
		let input5;
		let t39;
		let div8;
		let label8;
		let t41;
		let input6;
		let t42;
		let div9;
		let label9;
		let t44;
		let input7;
		let t45;
		let div10;
		let label10;
		let t47;
		let input8;
		let t48;
		let div11;
		let label11;
		let t50;
		let input9;
		let t51;
		let section1;
		let h21;
		let t53;
		let div21;
		let div13;
		let label12;
		let t55;
		let input10;
		let t56;
		let div14;
		let label13;
		let t58;
		let input11;
		let t59;
		let div15;
		let label14;
		let t61;
		let input12;
		let t62;
		let div16;
		let label15;
		let t64;
		let input13;
		let t65;
		let div17;
		let label16;
		let t67;
		let input14;
		let t68;
		let div18;
		let label17;
		let t70;
		let input15;
		let t71;
		let div19;
		let label18;
		let t73;
		let input16;
		let t74;
		let div20;
		let label19;
		let t76;
		let input17;
		let t77;
		let section2;
		let h22;
		let t79;
		let div25;
		let div22;
		let label20;
		let t81;
		let input18;
		let t82;
		let div23;
		let label21;
		let t84;
		let input19;
		let t85;
		let div24;
		let label22;
		let t87;
		let input20;
		let t88;
		let section3;
		let h23;
		let t90;
		let div31;
		let div26;
		let label23;
		let t92;
		let input21;
		let t93;
		let div27;
		let label24;
		let t95;
		let input22;
		let t96;
		let div28;
		let label25;
		let t98;
		let input23;
		let t99;
		let div29;
		let label26;
		let t101;
		let input24;
		let t102;
		let div30;
		let label27;
		let t104;
		let input25;
		let t105;
		let section4;
		let h24;
		let t107;
		let div37;
		let div32;
		let label28;
		let t109;
		let input26;
		let t110;
		let div33;
		let label29;
		let t112;
		let input27;
		let t113;
		let div34;
		let label30;
		let t115;
		let input28;
		let t116;
		let div35;
		let label31;
		let t118;
		let input29;
		let t119;
		let div36;
		let label32;
		let t121;
		let input30;
		let t122;
		let div38;
		let button1;
		let fontawesomeicon1;
		let t123;
		let t124_value = (/*saving*/ ctx[34] ? "Saving..." : "Save Learner") + "";
		let t124;
		let t125;
		let button2;
		let current;
		let mounted;
		let dispose;
		fontawesomeicon0 = new FontAwesomeIcon({ props: { icon: faArrowLeft } });
		let if_block = /*error*/ ctx[35] && create_if_block$4(ctx);
		fontawesomeicon1 = new FontAwesomeIcon({ props: { icon: faSave } });

		return {
			c() {
				div39 = element("div");
				h1 = element("h1");
				h1.textContent = "Add New Learner";
				t1 = space();
				button0 = element("button");
				create_component(fontawesomeicon0.$$.fragment);
				t2 = text(" Back");
				t3 = space();
				if (if_block) if_block.c();
				t4 = space();
				form = element("form");
				section0 = element("section");
				h20 = element("h2");
				h20.textContent = "Learner Information";
				t6 = space();
				div12 = element("div");
				div0 = element("div");
				label0 = element("label");
				label0.textContent = "Registration Date";
				t8 = space();
				input0 = element("input");
				t9 = space();
				div1 = element("div");
				label1 = element("label");
				label1.textContent = "Attendance Category";
				t11 = space();
				select0 = element("select");
				option0 = element("option");
				option0.textContent = "Select";
				option1 = element("option");
				option1.textContent = "Part Time";
				option2 = element("option");
				option2.textContent = "Full Time";
				option3 = element("option");
				option3.textContent = "Online";
				t16 = space();
				div2 = element("div");
				label2 = element("label");
				label2.textContent = "Title";
				t18 = space();
				input1 = element("input");
				t19 = space();
				div3 = element("div");
				label3 = element("label");
				label3.textContent = "First Name";
				t21 = space();
				input2 = element("input");
				t22 = space();
				div4 = element("div");
				label4 = element("label");
				label4.textContent = "Surname";
				t24 = space();
				input3 = element("input");
				t25 = space();
				div5 = element("div");
				label5 = element("label");
				label5.innerHTML = `Initials <span class="optional svelte-1cc0da5">(optional)</span>`;
				t28 = space();
				input4 = element("input");
				t29 = space();
				div6 = element("div");
				label6 = element("label");
				label6.textContent = "Gender";
				t31 = space();
				select1 = element("select");
				option4 = element("option");
				option4.textContent = "Select";
				option5 = element("option");
				option5.textContent = "Male";
				option6 = element("option");
				option6.textContent = "Female";
				option7 = element("option");
				option7.textContent = "Other";
				t36 = space();
				div7 = element("div");
				label7 = element("label");
				label7.textContent = "Date of Birth";
				t38 = space();
				input5 = element("input");
				t39 = space();
				div8 = element("div");
				label8 = element("label");
				label8.textContent = "Race";
				t41 = space();
				input6 = element("input");
				t42 = space();
				div9 = element("div");
				label9 = element("label");
				label9.textContent = "Nationality";
				t44 = space();
				input7 = element("input");
				t45 = space();
				div10 = element("div");
				label10 = element("label");
				label10.textContent = "ID / Passport";
				t47 = space();
				input8 = element("input");
				t48 = space();
				div11 = element("div");
				label11 = element("label");
				label11.textContent = "Highest Qualification";
				t50 = space();
				input9 = element("input");
				t51 = space();
				section1 = element("section");
				h21 = element("h2");
				h21.textContent = "Address & Contact";
				t53 = space();
				div21 = element("div");
				div13 = element("div");
				label12 = element("label");
				label12.textContent = "Street Number";
				t55 = space();
				input10 = element("input");
				t56 = space();
				div14 = element("div");
				label13 = element("label");
				label13.textContent = "Street Name";
				t58 = space();
				input11 = element("input");
				t59 = space();
				div15 = element("div");
				label14 = element("label");
				label14.textContent = "Town";
				t61 = space();
				input12 = element("input");
				t62 = space();
				div16 = element("div");
				label15 = element("label");
				label15.textContent = "City";
				t64 = space();
				input13 = element("input");
				t65 = space();
				div17 = element("div");
				label16 = element("label");
				label16.textContent = "Province";
				t67 = space();
				input14 = element("input");
				t68 = space();
				div18 = element("div");
				label17 = element("label");
				label17.textContent = "Telephone";
				t70 = space();
				input15 = element("input");
				t71 = space();
				div19 = element("div");
				label18 = element("label");
				label18.textContent = "Cell";
				t73 = space();
				input16 = element("input");
				t74 = space();
				div20 = element("div");
				label19 = element("label");
				label19.textContent = "Email";
				t76 = space();
				input17 = element("input");
				t77 = space();
				section2 = element("section");
				h22 = element("h2");
				h22.textContent = "Next of Kin";
				t79 = space();
				div25 = element("div");
				div22 = element("div");
				label20 = element("label");
				label20.textContent = "Name";
				t81 = space();
				input18 = element("input");
				t82 = space();
				div23 = element("div");
				label21 = element("label");
				label21.textContent = "Relation";
				t84 = space();
				input19 = element("input");
				t85 = space();
				div24 = element("div");
				label22 = element("label");
				label22.textContent = "Contact";
				t87 = space();
				input20 = element("input");
				t88 = space();
				section3 = element("section");
				h23 = element("h2");
				h23.textContent = "Mother Details";
				t90 = space();
				div31 = element("div");
				div26 = element("div");
				label23 = element("label");
				label23.textContent = "First Name";
				t92 = space();
				input21 = element("input");
				t93 = space();
				div27 = element("div");
				label24 = element("label");
				label24.textContent = "Surname";
				t95 = space();
				input22 = element("input");
				t96 = space();
				div28 = element("div");
				label25 = element("label");
				label25.textContent = "Email";
				t98 = space();
				input23 = element("input");
				t99 = space();
				div29 = element("div");
				label26 = element("label");
				label26.textContent = "Phone";
				t101 = space();
				input24 = element("input");
				t102 = space();
				div30 = element("div");
				label27 = element("label");
				label27.textContent = "Alt Phone";
				t104 = space();
				input25 = element("input");
				t105 = space();
				section4 = element("section");
				h24 = element("h2");
				h24.textContent = "Father Details";
				t107 = space();
				div37 = element("div");
				div32 = element("div");
				label28 = element("label");
				label28.textContent = "First Name";
				t109 = space();
				input26 = element("input");
				t110 = space();
				div33 = element("div");
				label29 = element("label");
				label29.textContent = "Surname";
				t112 = space();
				input27 = element("input");
				t113 = space();
				div34 = element("div");
				label30 = element("label");
				label30.textContent = "Email";
				t115 = space();
				input28 = element("input");
				t116 = space();
				div35 = element("div");
				label31 = element("label");
				label31.textContent = "Phone";
				t118 = space();
				input29 = element("input");
				t119 = space();
				div36 = element("div");
				label32 = element("label");
				label32.textContent = "Alt Phone";
				t121 = space();
				input30 = element("input");
				t122 = space();
				div38 = element("div");
				button1 = element("button");
				create_component(fontawesomeicon1.$$.fragment);
				t123 = space();
				t124 = text(t124_value);
				t125 = space();
				button2 = element("button");
				button2.textContent = "Clear";
				attr(button0, "class", "back-btn svelte-1cc0da5");
				attr(h20, "class", "svelte-1cc0da5");
				attr(label0, "for", "registration_date");
				attr(input0, "id", "registration_date");
				attr(input0, "type", "date");
				input0.required = true;
				attr(input0, "class", "svelte-1cc0da5");
				attr(div0, "class", "field svelte-1cc0da5");
				attr(label1, "for", "attendance_category");
				option0.__value = "";
				set_input_value(option0, option0.__value);
				option1.__value = "Part Time";
				set_input_value(option1, option1.__value);
				option2.__value = "Full Time";
				set_input_value(option2, option2.__value);
				option3.__value = "Online";
				set_input_value(option3, option3.__value);
				attr(select0, "id", "attendance_category");
				select0.required = true;
				attr(select0, "class", "svelte-1cc0da5");
				if (/*attendance_category*/ ctx[5] === void 0) add_render_callback(() => /*select0_change_handler*/ ctx[40].call(select0));
				attr(div1, "class", "field svelte-1cc0da5");
				attr(label2, "for", "title");
				attr(input1, "id", "title");
				attr(input1, "placeholder", "Title");
				attr(input1, "class", "svelte-1cc0da5");
				attr(div2, "class", "field svelte-1cc0da5");
				attr(label3, "for", "name");
				attr(input2, "id", "name");
				attr(input2, "placeholder", "First Name");
				input2.required = true;
				attr(input2, "class", "svelte-1cc0da5");
				attr(div3, "class", "field svelte-1cc0da5");
				attr(label4, "for", "surname");
				attr(input3, "id", "surname");
				attr(input3, "placeholder", "Surname");
				input3.required = true;
				attr(input3, "class", "svelte-1cc0da5");
				attr(div4, "class", "field svelte-1cc0da5");
				attr(label5, "for", "initials");
				attr(input4, "id", "initials");
				attr(input4, "placeholder", "Initials");
				attr(input4, "class", "svelte-1cc0da5");
				attr(div5, "class", "field svelte-1cc0da5");
				attr(label6, "for", "gender");
				option4.__value = "";
				set_input_value(option4, option4.__value);
				option5.__value = "M";
				set_input_value(option5, option5.__value);
				option6.__value = "F";
				set_input_value(option6, option6.__value);
				option7.__value = "O";
				set_input_value(option7, option7.__value);
				attr(select1, "id", "gender");
				select1.required = true;
				attr(select1, "class", "svelte-1cc0da5");
				if (/*gender*/ ctx[8] === void 0) add_render_callback(() => /*select1_change_handler*/ ctx[45].call(select1));
				attr(div6, "class", "field svelte-1cc0da5");
				attr(label7, "for", "dob");
				attr(input5, "id", "dob");
				attr(input5, "type", "date");
				input5.required = true;
				attr(input5, "class", "svelte-1cc0da5");
				attr(div7, "class", "field svelte-1cc0da5");
				attr(label8, "for", "race");
				attr(input6, "id", "race");
				attr(input6, "placeholder", "Race");
				attr(input6, "class", "svelte-1cc0da5");
				attr(div8, "class", "field svelte-1cc0da5");
				attr(label9, "for", "nationality");
				attr(input7, "id", "nationality");
				attr(input7, "placeholder", "Nationality");
				attr(input7, "class", "svelte-1cc0da5");
				attr(div9, "class", "field svelte-1cc0da5");
				attr(label10, "for", "id_passport");
				attr(input8, "id", "id_passport");
				attr(input8, "placeholder", "ID / Passport");
				attr(input8, "class", "svelte-1cc0da5");
				attr(div10, "class", "field svelte-1cc0da5");
				attr(label11, "for", "highest_qualification");
				attr(input9, "id", "highest_qualification");
				attr(input9, "placeholder", "Enter Highest Qualification");
				attr(input9, "class", "svelte-1cc0da5");
				attr(div11, "class", "field full-width svelte-1cc0da5");
				attr(div12, "class", "form-grid svelte-1cc0da5");
				attr(section0, "class", "form-section svelte-1cc0da5");
				attr(h21, "class", "svelte-1cc0da5");
				attr(label12, "for", "street_number");
				attr(input10, "id", "street_number");
				attr(input10, "placeholder", "Street Number");
				attr(input10, "class", "svelte-1cc0da5");
				attr(div13, "class", "field svelte-1cc0da5");
				attr(label13, "for", "street_name");
				attr(input11, "id", "street_name");
				attr(input11, "placeholder", "Street Name");
				attr(input11, "class", "svelte-1cc0da5");
				attr(div14, "class", "field svelte-1cc0da5");
				attr(label14, "for", "town");
				attr(input12, "id", "town");
				attr(input12, "placeholder", "Town");
				attr(input12, "class", "svelte-1cc0da5");
				attr(div15, "class", "field svelte-1cc0da5");
				attr(label15, "for", "city");
				attr(input13, "id", "city");
				attr(input13, "placeholder", "City");
				attr(input13, "class", "svelte-1cc0da5");
				attr(div16, "class", "field svelte-1cc0da5");
				attr(label16, "for", "province");
				attr(input14, "id", "province");
				attr(input14, "placeholder", "Province");
				attr(input14, "class", "svelte-1cc0da5");
				attr(div17, "class", "field svelte-1cc0da5");
				attr(label17, "for", "telephone");
				attr(input15, "id", "telephone");
				attr(input15, "placeholder", "Telephone");
				attr(input15, "class", "svelte-1cc0da5");
				attr(div18, "class", "field svelte-1cc0da5");
				attr(label18, "for", "cell");
				attr(input16, "id", "cell");
				attr(input16, "placeholder", "Cell");
				attr(input16, "class", "svelte-1cc0da5");
				attr(div19, "class", "field svelte-1cc0da5");
				attr(label19, "for", "email");
				attr(input17, "id", "email");
				attr(input17, "type", "email");
				attr(input17, "placeholder", "Email");
				attr(input17, "class", "svelte-1cc0da5");
				attr(div20, "class", "field svelte-1cc0da5");
				attr(div21, "class", "form-grid svelte-1cc0da5");
				attr(section1, "class", "form-section svelte-1cc0da5");
				attr(h22, "class", "svelte-1cc0da5");
				attr(label20, "for", "next_of_kin_name");
				attr(input18, "id", "next_of_kin_name");
				attr(input18, "placeholder", "Name");
				attr(input18, "class", "svelte-1cc0da5");
				attr(div22, "class", "field svelte-1cc0da5");
				attr(label21, "for", "next_of_kin_relation");
				attr(input19, "id", "next_of_kin_relation");
				attr(input19, "placeholder", "Relation");
				attr(input19, "class", "svelte-1cc0da5");
				attr(div23, "class", "field svelte-1cc0da5");
				attr(label22, "for", "next_of_kin_contact");
				attr(input20, "id", "next_of_kin_contact");
				attr(input20, "placeholder", "Contact");
				attr(input20, "class", "svelte-1cc0da5");
				attr(div24, "class", "field svelte-1cc0da5");
				attr(div25, "class", "form-grid svelte-1cc0da5");
				attr(section2, "class", "form-section svelte-1cc0da5");
				attr(h23, "class", "svelte-1cc0da5");
				attr(label23, "for", "mother_first_name");
				attr(input21, "id", "mother_first_name");
				attr(input21, "placeholder", "First Name");
				attr(input21, "class", "svelte-1cc0da5");
				attr(div26, "class", "field svelte-1cc0da5");
				attr(label24, "for", "mother_surname");
				attr(input22, "id", "mother_surname");
				attr(input22, "placeholder", "Surname");
				attr(input22, "class", "svelte-1cc0da5");
				attr(div27, "class", "field svelte-1cc0da5");
				attr(label25, "for", "mother_email");
				attr(input23, "id", "mother_email");
				attr(input23, "type", "email");
				attr(input23, "placeholder", "Email");
				attr(input23, "class", "svelte-1cc0da5");
				attr(div28, "class", "field svelte-1cc0da5");
				attr(label26, "for", "mother_phone");
				attr(input24, "id", "mother_phone");
				attr(input24, "placeholder", "Phone");
				attr(input24, "class", "svelte-1cc0da5");
				attr(div29, "class", "field svelte-1cc0da5");
				attr(label27, "for", "mother_alt_phone");
				attr(input25, "id", "mother_alt_phone");
				attr(input25, "placeholder", "Alt Phone");
				attr(input25, "class", "svelte-1cc0da5");
				attr(div30, "class", "field svelte-1cc0da5");
				attr(div31, "class", "form-grid svelte-1cc0da5");
				attr(section3, "class", "form-section svelte-1cc0da5");
				attr(h24, "class", "svelte-1cc0da5");
				attr(label28, "for", "father_first_name");
				attr(input26, "id", "father_first_name");
				attr(input26, "placeholder", "First Name");
				attr(input26, "class", "svelte-1cc0da5");
				attr(div32, "class", "field svelte-1cc0da5");
				attr(label29, "for", "father_surname");
				attr(input27, "id", "father_surname");
				attr(input27, "placeholder", "Surname");
				attr(input27, "class", "svelte-1cc0da5");
				attr(div33, "class", "field svelte-1cc0da5");
				attr(label30, "for", "father_email");
				attr(input28, "id", "father_email");
				attr(input28, "type", "email");
				attr(input28, "placeholder", "Email");
				attr(input28, "class", "svelte-1cc0da5");
				attr(div34, "class", "field svelte-1cc0da5");
				attr(label31, "for", "father_phone");
				attr(input29, "id", "father_phone");
				attr(input29, "placeholder", "Phone");
				attr(input29, "class", "svelte-1cc0da5");
				attr(div35, "class", "field svelte-1cc0da5");
				attr(label32, "for", "father_alt_phone");
				attr(input30, "id", "father_alt_phone");
				attr(input30, "placeholder", "Alt Phone");
				attr(input30, "class", "svelte-1cc0da5");
				attr(div36, "class", "field svelte-1cc0da5");
				attr(div37, "class", "form-grid svelte-1cc0da5");
				attr(section4, "class", "form-section svelte-1cc0da5");
				attr(button1, "type", "submit");
				attr(button1, "class", "save svelte-1cc0da5");
				button1.disabled = /*saving*/ ctx[34];
				attr(button2, "type", "button");
				attr(button2, "class", "clear svelte-1cc0da5");
				attr(div38, "class", "actions svelte-1cc0da5");
				attr(div39, "class", "form-page svelte-1cc0da5");
			},
			m(target, anchor) {
				insert(target, div39, anchor);
				append(div39, h1);
				append(div39, t1);
				append(div39, button0);
				mount_component(fontawesomeicon0, button0, null);
				append(button0, t2);
				append(div39, t3);
				if (if_block) if_block.m(div39, null);
				append(div39, t4);
				append(div39, form);
				append(form, section0);
				append(section0, h20);
				append(section0, t6);
				append(section0, div12);
				append(div12, div0);
				append(div0, label0);
				append(div0, t8);
				append(div0, input0);
				set_input_value(input0, /*registration_date*/ ctx[4]);
				append(div12, t9);
				append(div12, div1);
				append(div1, label1);
				append(div1, t11);
				append(div1, select0);
				append(select0, option0);
				append(select0, option1);
				append(select0, option2);
				append(select0, option3);
				select_option(select0, /*attendance_category*/ ctx[5], true);
				append(div12, t16);
				append(div12, div2);
				append(div2, label2);
				append(div2, t18);
				append(div2, input1);
				set_input_value(input1, /*title*/ ctx[6]);
				append(div12, t19);
				append(div12, div3);
				append(div3, label3);
				append(div3, t21);
				append(div3, input2);
				set_input_value(input2, /*name*/ ctx[1]);
				append(div12, t22);
				append(div12, div4);
				append(div4, label4);
				append(div4, t24);
				append(div4, input3);
				set_input_value(input3, /*surname*/ ctx[2]);
				append(div12, t25);
				append(div12, div5);
				append(div5, label5);
				append(div5, t28);
				append(div5, input4);
				set_input_value(input4, /*initials*/ ctx[7]);
				append(div12, t29);
				append(div12, div6);
				append(div6, label6);
				append(div6, t31);
				append(div6, select1);
				append(select1, option4);
				append(select1, option5);
				append(select1, option6);
				append(select1, option7);
				select_option(select1, /*gender*/ ctx[8], true);
				append(div12, t36);
				append(div12, div7);
				append(div7, label7);
				append(div7, t38);
				append(div7, input5);
				set_input_value(input5, /*dob*/ ctx[3]);
				append(div12, t39);
				append(div12, div8);
				append(div8, label8);
				append(div8, t41);
				append(div8, input6);
				set_input_value(input6, /*race*/ ctx[9]);
				append(div12, t42);
				append(div12, div9);
				append(div9, label9);
				append(div9, t44);
				append(div9, input7);
				set_input_value(input7, /*nationality*/ ctx[10]);
				append(div12, t45);
				append(div12, div10);
				append(div10, label10);
				append(div10, t47);
				append(div10, input8);
				set_input_value(input8, /*id_passport*/ ctx[11]);
				append(div12, t48);
				append(div12, div11);
				append(div11, label11);
				append(div11, t50);
				append(div11, input9);
				set_input_value(input9, /*highest_qualification*/ ctx[12]);
				append(form, t51);
				append(form, section1);
				append(section1, h21);
				append(section1, t53);
				append(section1, div21);
				append(div21, div13);
				append(div13, label12);
				append(div13, t55);
				append(div13, input10);
				set_input_value(input10, /*street_number*/ ctx[13]);
				append(div21, t56);
				append(div21, div14);
				append(div14, label13);
				append(div14, t58);
				append(div14, input11);
				set_input_value(input11, /*street_name*/ ctx[14]);
				append(div21, t59);
				append(div21, div15);
				append(div15, label14);
				append(div15, t61);
				append(div15, input12);
				set_input_value(input12, /*town*/ ctx[15]);
				append(div21, t62);
				append(div21, div16);
				append(div16, label15);
				append(div16, t64);
				append(div16, input13);
				set_input_value(input13, /*city*/ ctx[16]);
				append(div21, t65);
				append(div21, div17);
				append(div17, label16);
				append(div17, t67);
				append(div17, input14);
				set_input_value(input14, /*province*/ ctx[17]);
				append(div21, t68);
				append(div21, div18);
				append(div18, label17);
				append(div18, t70);
				append(div18, input15);
				set_input_value(input15, /*telephone*/ ctx[18]);
				append(div21, t71);
				append(div21, div19);
				append(div19, label18);
				append(div19, t73);
				append(div19, input16);
				set_input_value(input16, /*cell*/ ctx[19]);
				append(div21, t74);
				append(div21, div20);
				append(div20, label19);
				append(div20, t76);
				append(div20, input17);
				set_input_value(input17, /*email*/ ctx[20]);
				append(form, t77);
				append(form, section2);
				append(section2, h22);
				append(section2, t79);
				append(section2, div25);
				append(div25, div22);
				append(div22, label20);
				append(div22, t81);
				append(div22, input18);
				set_input_value(input18, /*next_of_kin_name*/ ctx[21]);
				append(div25, t82);
				append(div25, div23);
				append(div23, label21);
				append(div23, t84);
				append(div23, input19);
				set_input_value(input19, /*next_of_kin_relation*/ ctx[22]);
				append(div25, t85);
				append(div25, div24);
				append(div24, label22);
				append(div24, t87);
				append(div24, input20);
				set_input_value(input20, /*next_of_kin_contact*/ ctx[23]);
				append(form, t88);
				append(form, section3);
				append(section3, h23);
				append(section3, t90);
				append(section3, div31);
				append(div31, div26);
				append(div26, label23);
				append(div26, t92);
				append(div26, input21);
				set_input_value(input21, /*mother_first_name*/ ctx[24]);
				append(div31, t93);
				append(div31, div27);
				append(div27, label24);
				append(div27, t95);
				append(div27, input22);
				set_input_value(input22, /*mother_surname*/ ctx[25]);
				append(div31, t96);
				append(div31, div28);
				append(div28, label25);
				append(div28, t98);
				append(div28, input23);
				set_input_value(input23, /*mother_email*/ ctx[26]);
				append(div31, t99);
				append(div31, div29);
				append(div29, label26);
				append(div29, t101);
				append(div29, input24);
				set_input_value(input24, /*mother_phone*/ ctx[27]);
				append(div31, t102);
				append(div31, div30);
				append(div30, label27);
				append(div30, t104);
				append(div30, input25);
				set_input_value(input25, /*mother_alt_phone*/ ctx[28]);
				append(form, t105);
				append(form, section4);
				append(section4, h24);
				append(section4, t107);
				append(section4, div37);
				append(div37, div32);
				append(div32, label28);
				append(div32, t109);
				append(div32, input26);
				set_input_value(input26, /*father_first_name*/ ctx[29]);
				append(div37, t110);
				append(div37, div33);
				append(div33, label29);
				append(div33, t112);
				append(div33, input27);
				set_input_value(input27, /*father_surname*/ ctx[30]);
				append(div37, t113);
				append(div37, div34);
				append(div34, label30);
				append(div34, t115);
				append(div34, input28);
				set_input_value(input28, /*father_email*/ ctx[31]);
				append(div37, t116);
				append(div37, div35);
				append(div35, label31);
				append(div35, t118);
				append(div35, input29);
				set_input_value(input29, /*father_phone*/ ctx[32]);
				append(div37, t119);
				append(div37, div36);
				append(div36, label32);
				append(div36, t121);
				append(div36, input30);
				set_input_value(input30, /*father_alt_phone*/ ctx[33]);
				append(form, t122);
				append(form, div38);
				append(div38, button1);
				mount_component(fontawesomeicon1, button1, null);
				append(button1, t123);
				append(button1, t124);
				append(div38, t125);
				append(div38, button2);
				current = true;

				if (!mounted) {
					dispose = [
						listen(button0, "click", /*click_handler*/ ctx[38]),
						listen(input0, "input", /*input0_input_handler*/ ctx[39]),
						listen(select0, "change", /*select0_change_handler*/ ctx[40]),
						listen(input1, "input", /*input1_input_handler*/ ctx[41]),
						listen(input2, "input", /*input2_input_handler*/ ctx[42]),
						listen(input3, "input", /*input3_input_handler*/ ctx[43]),
						listen(input4, "input", /*input4_input_handler*/ ctx[44]),
						listen(select1, "change", /*select1_change_handler*/ ctx[45]),
						listen(input5, "input", /*input5_input_handler*/ ctx[46]),
						listen(input6, "input", /*input6_input_handler*/ ctx[47]),
						listen(input7, "input", /*input7_input_handler*/ ctx[48]),
						listen(input8, "input", /*input8_input_handler*/ ctx[49]),
						listen(input9, "input", /*input9_input_handler*/ ctx[50]),
						listen(input10, "input", /*input10_input_handler*/ ctx[51]),
						listen(input11, "input", /*input11_input_handler*/ ctx[52]),
						listen(input12, "input", /*input12_input_handler*/ ctx[53]),
						listen(input13, "input", /*input13_input_handler*/ ctx[54]),
						listen(input14, "input", /*input14_input_handler*/ ctx[55]),
						listen(input15, "input", /*input15_input_handler*/ ctx[56]),
						listen(input16, "input", /*input16_input_handler*/ ctx[57]),
						listen(input17, "input", /*input17_input_handler*/ ctx[58]),
						listen(input18, "input", /*input18_input_handler*/ ctx[59]),
						listen(input19, "input", /*input19_input_handler*/ ctx[60]),
						listen(input20, "input", /*input20_input_handler*/ ctx[61]),
						listen(input21, "input", /*input21_input_handler*/ ctx[62]),
						listen(input22, "input", /*input22_input_handler*/ ctx[63]),
						listen(input23, "input", /*input23_input_handler*/ ctx[64]),
						listen(input24, "input", /*input24_input_handler*/ ctx[65]),
						listen(input25, "input", /*input25_input_handler*/ ctx[66]),
						listen(input26, "input", /*input26_input_handler*/ ctx[67]),
						listen(input27, "input", /*input27_input_handler*/ ctx[68]),
						listen(input28, "input", /*input28_input_handler*/ ctx[69]),
						listen(input29, "input", /*input29_input_handler*/ ctx[70]),
						listen(input30, "input", /*input30_input_handler*/ ctx[71]),
						listen(button2, "click", /*clearForm*/ ctx[37]),
						listen(form, "submit", prevent_default(/*saveStudent*/ ctx[36]))
					];

					mounted = true;
				}
			},
			p(ctx, dirty) {
				if (/*error*/ ctx[35]) {
					if (if_block) {
						if_block.p(ctx, dirty);
					} else {
						if_block = create_if_block$4(ctx);
						if_block.c();
						if_block.m(div39, t4);
					}
				} else if (if_block) {
					if_block.d(1);
					if_block = null;
				}

				if (dirty[0] & /*registration_date*/ 16) {
					set_input_value(input0, /*registration_date*/ ctx[4]);
				}

				if (dirty[0] & /*attendance_category*/ 32) {
					select_option(select0, /*attendance_category*/ ctx[5]);
				}

				if (dirty[0] & /*title*/ 64 && input1.value !== /*title*/ ctx[6]) {
					set_input_value(input1, /*title*/ ctx[6]);
				}

				if (dirty[0] & /*name*/ 2 && input2.value !== /*name*/ ctx[1]) {
					set_input_value(input2, /*name*/ ctx[1]);
				}

				if (dirty[0] & /*surname*/ 4 && input3.value !== /*surname*/ ctx[2]) {
					set_input_value(input3, /*surname*/ ctx[2]);
				}

				if (dirty[0] & /*initials*/ 128 && input4.value !== /*initials*/ ctx[7]) {
					set_input_value(input4, /*initials*/ ctx[7]);
				}

				if (dirty[0] & /*gender*/ 256) {
					select_option(select1, /*gender*/ ctx[8]);
				}

				if (dirty[0] & /*dob*/ 8) {
					set_input_value(input5, /*dob*/ ctx[3]);
				}

				if (dirty[0] & /*race*/ 512 && input6.value !== /*race*/ ctx[9]) {
					set_input_value(input6, /*race*/ ctx[9]);
				}

				if (dirty[0] & /*nationality*/ 1024 && input7.value !== /*nationality*/ ctx[10]) {
					set_input_value(input7, /*nationality*/ ctx[10]);
				}

				if (dirty[0] & /*id_passport*/ 2048 && input8.value !== /*id_passport*/ ctx[11]) {
					set_input_value(input8, /*id_passport*/ ctx[11]);
				}

				if (dirty[0] & /*highest_qualification*/ 4096 && input9.value !== /*highest_qualification*/ ctx[12]) {
					set_input_value(input9, /*highest_qualification*/ ctx[12]);
				}

				if (dirty[0] & /*street_number*/ 8192 && input10.value !== /*street_number*/ ctx[13]) {
					set_input_value(input10, /*street_number*/ ctx[13]);
				}

				if (dirty[0] & /*street_name*/ 16384 && input11.value !== /*street_name*/ ctx[14]) {
					set_input_value(input11, /*street_name*/ ctx[14]);
				}

				if (dirty[0] & /*town*/ 32768 && input12.value !== /*town*/ ctx[15]) {
					set_input_value(input12, /*town*/ ctx[15]);
				}

				if (dirty[0] & /*city*/ 65536 && input13.value !== /*city*/ ctx[16]) {
					set_input_value(input13, /*city*/ ctx[16]);
				}

				if (dirty[0] & /*province*/ 131072 && input14.value !== /*province*/ ctx[17]) {
					set_input_value(input14, /*province*/ ctx[17]);
				}

				if (dirty[0] & /*telephone*/ 262144 && input15.value !== /*telephone*/ ctx[18]) {
					set_input_value(input15, /*telephone*/ ctx[18]);
				}

				if (dirty[0] & /*cell*/ 524288 && input16.value !== /*cell*/ ctx[19]) {
					set_input_value(input16, /*cell*/ ctx[19]);
				}

				if (dirty[0] & /*email*/ 1048576 && input17.value !== /*email*/ ctx[20]) {
					set_input_value(input17, /*email*/ ctx[20]);
				}

				if (dirty[0] & /*next_of_kin_name*/ 2097152 && input18.value !== /*next_of_kin_name*/ ctx[21]) {
					set_input_value(input18, /*next_of_kin_name*/ ctx[21]);
				}

				if (dirty[0] & /*next_of_kin_relation*/ 4194304 && input19.value !== /*next_of_kin_relation*/ ctx[22]) {
					set_input_value(input19, /*next_of_kin_relation*/ ctx[22]);
				}

				if (dirty[0] & /*next_of_kin_contact*/ 8388608 && input20.value !== /*next_of_kin_contact*/ ctx[23]) {
					set_input_value(input20, /*next_of_kin_contact*/ ctx[23]);
				}

				if (dirty[0] & /*mother_first_name*/ 16777216 && input21.value !== /*mother_first_name*/ ctx[24]) {
					set_input_value(input21, /*mother_first_name*/ ctx[24]);
				}

				if (dirty[0] & /*mother_surname*/ 33554432 && input22.value !== /*mother_surname*/ ctx[25]) {
					set_input_value(input22, /*mother_surname*/ ctx[25]);
				}

				if (dirty[0] & /*mother_email*/ 67108864 && input23.value !== /*mother_email*/ ctx[26]) {
					set_input_value(input23, /*mother_email*/ ctx[26]);
				}

				if (dirty[0] & /*mother_phone*/ 134217728 && input24.value !== /*mother_phone*/ ctx[27]) {
					set_input_value(input24, /*mother_phone*/ ctx[27]);
				}

				if (dirty[0] & /*mother_alt_phone*/ 268435456 && input25.value !== /*mother_alt_phone*/ ctx[28]) {
					set_input_value(input25, /*mother_alt_phone*/ ctx[28]);
				}

				if (dirty[0] & /*father_first_name*/ 536870912 && input26.value !== /*father_first_name*/ ctx[29]) {
					set_input_value(input26, /*father_first_name*/ ctx[29]);
				}

				if (dirty[0] & /*father_surname*/ 1073741824 && input27.value !== /*father_surname*/ ctx[30]) {
					set_input_value(input27, /*father_surname*/ ctx[30]);
				}

				if (dirty[1] & /*father_email*/ 1 && input28.value !== /*father_email*/ ctx[31]) {
					set_input_value(input28, /*father_email*/ ctx[31]);
				}

				if (dirty[1] & /*father_phone*/ 2 && input29.value !== /*father_phone*/ ctx[32]) {
					set_input_value(input29, /*father_phone*/ ctx[32]);
				}

				if (dirty[1] & /*father_alt_phone*/ 4 && input30.value !== /*father_alt_phone*/ ctx[33]) {
					set_input_value(input30, /*father_alt_phone*/ ctx[33]);
				}

				if ((!current || dirty[1] & /*saving*/ 8) && t124_value !== (t124_value = (/*saving*/ ctx[34] ? "Saving..." : "Save Learner") + "")) set_data(t124, t124_value);

				if (!current || dirty[1] & /*saving*/ 8) {
					button1.disabled = /*saving*/ ctx[34];
				}
			},
			i(local) {
				if (current) return;
				transition_in(fontawesomeicon0.$$.fragment, local);
				transition_in(fontawesomeicon1.$$.fragment, local);
				current = true;
			},
			o(local) {
				transition_out(fontawesomeicon0.$$.fragment, local);
				transition_out(fontawesomeicon1.$$.fragment, local);
				current = false;
			},
			d(detaching) {
				if (detaching) {
					detach(div39);
				}

				destroy_component(fontawesomeicon0);
				if (if_block) if_block.d();
				destroy_component(fontawesomeicon1);
				mounted = false;
				run_all(dispose);
			}
		};
	}

	function instance$4($$self, $$props, $$invalidate) {
		let { goTo } = $$props;

		// Required fields
		let name = "";

		let surname = "";
		let dob = "";

		// Optional fields
		let registration_date = "";

		let attendance_category = "";
		let title = "";
		let year = new Date().getFullYear();
		let initials = "";
		let gender = "";
		let race = "";
		let nationality = "";
		let id_passport = "";
		let highest_qualification = "";
		let street_number = "";
		let street_name = "";
		let town = "";
		let city = "";
		let province = "";
		let telephone = "";
		let cell = "";
		let email = "";
		let next_of_kin_name = "";
		let next_of_kin_relation = "";
		let next_of_kin_contact = "";
		let mother_first_name = "";
		let mother_surname = "";
		let mother_email = "";
		let mother_phone = "";
		let mother_alt_phone = "";
		let father_first_name = "";
		let father_surname = "";
		let father_email = "";
		let father_phone = "";
		let father_alt_phone = "";
		let saving = false;
		let error = "";

		async function saveStudent() {
			if (!name || !surname || !dob) {
				$$invalidate(35, error = "Please fill all required fields: Name, Surname, Date of Birth.");
				return;
			}

			$$invalidate(34, saving = true);
			$$invalidate(35, error = "");

			const studentData = {
				student: {
					registrationDate: registration_date || null,
					attendanceCategory: attendance_category || null,
					title: title || null,
					year,
					name,
					surname,
					initials: initials || null,
					gender: gender || null,
					race: race || null,
					dob,
					nationality: nationality || null,
					idPassport: id_passport || null,
					highestQualification: highest_qualification || null,
					streetNumber: street_number || null,
					streetName: street_name || null,
					town: town || null,
					city: city || null,
					province: province || null,
					telephone: telephone || null,
					cell: cell || null,
					email: email || null,
					nextOfKinName: next_of_kin_name || null,
					nextOfKinRelation: next_of_kin_relation || null,
					nextOfKinContact: next_of_kin_contact || null,
					motherFirstName: mother_first_name || null,
					motherSurname: mother_surname || null,
					motherEmail: mother_email || null,
					motherPhone: mother_phone || null,
					motherAltPhone: mother_alt_phone || null,
					fatherFirstName: father_first_name || null,
					fatherSurname: father_surname || null,
					fatherEmail: father_email || null,
					fatherPhone: father_phone || null,
					fatherAltPhone: father_alt_phone || null
				}
			};

			try {
				await window.api.saveStudent(studentData);
				alert("Learner saved successfully ✓");
				goTo("Students");
			} catch(err) {
				console.error(err);

				$$invalidate(35, error = err.message.includes("UNIQUE constraint failed")
				? "Duplicate value detected (email or ID). ❌"
				: "Failed to save learner ❌");
			} finally {
				$$invalidate(34, saving = false);
			}
		}

		function clearForm() {
			$$invalidate(1, name = $$invalidate(2, surname = $$invalidate(3, dob = "")));
			$$invalidate(4, registration_date = $$invalidate(5, attendance_category = $$invalidate(6, title = $$invalidate(7, initials = $$invalidate(8, gender = $$invalidate(9, race = ""))))));
			$$invalidate(10, nationality = $$invalidate(11, id_passport = $$invalidate(12, highest_qualification = "")));
			$$invalidate(13, street_number = $$invalidate(14, street_name = $$invalidate(15, town = $$invalidate(16, city = $$invalidate(17, province = "")))));
			$$invalidate(18, telephone = $$invalidate(19, cell = $$invalidate(20, email = "")));
			$$invalidate(21, next_of_kin_name = $$invalidate(22, next_of_kin_relation = $$invalidate(23, next_of_kin_contact = "")));
			$$invalidate(24, mother_first_name = $$invalidate(25, mother_surname = $$invalidate(26, mother_email = $$invalidate(27, mother_phone = $$invalidate(28, mother_alt_phone = "")))));
			$$invalidate(29, father_first_name = $$invalidate(30, father_surname = $$invalidate(31, father_email = $$invalidate(32, father_phone = $$invalidate(33, father_alt_phone = "")))));
			$$invalidate(35, error = "");
		}

		const click_handler = () => goTo("Students");

		function input0_input_handler() {
			registration_date = this.value;
			$$invalidate(4, registration_date);
		}

		function select0_change_handler() {
			attendance_category = select_value(this);
			$$invalidate(5, attendance_category);
		}

		function input1_input_handler() {
			title = this.value;
			$$invalidate(6, title);
		}

		function input2_input_handler() {
			name = this.value;
			$$invalidate(1, name);
		}

		function input3_input_handler() {
			surname = this.value;
			$$invalidate(2, surname);
		}

		function input4_input_handler() {
			initials = this.value;
			$$invalidate(7, initials);
		}

		function select1_change_handler() {
			gender = select_value(this);
			$$invalidate(8, gender);
		}

		function input5_input_handler() {
			dob = this.value;
			$$invalidate(3, dob);
		}

		function input6_input_handler() {
			race = this.value;
			$$invalidate(9, race);
		}

		function input7_input_handler() {
			nationality = this.value;
			$$invalidate(10, nationality);
		}

		function input8_input_handler() {
			id_passport = this.value;
			$$invalidate(11, id_passport);
		}

		function input9_input_handler() {
			highest_qualification = this.value;
			$$invalidate(12, highest_qualification);
		}

		function input10_input_handler() {
			street_number = this.value;
			$$invalidate(13, street_number);
		}

		function input11_input_handler() {
			street_name = this.value;
			$$invalidate(14, street_name);
		}

		function input12_input_handler() {
			town = this.value;
			$$invalidate(15, town);
		}

		function input13_input_handler() {
			city = this.value;
			$$invalidate(16, city);
		}

		function input14_input_handler() {
			province = this.value;
			$$invalidate(17, province);
		}

		function input15_input_handler() {
			telephone = this.value;
			$$invalidate(18, telephone);
		}

		function input16_input_handler() {
			cell = this.value;
			$$invalidate(19, cell);
		}

		function input17_input_handler() {
			email = this.value;
			$$invalidate(20, email);
		}

		function input18_input_handler() {
			next_of_kin_name = this.value;
			$$invalidate(21, next_of_kin_name);
		}

		function input19_input_handler() {
			next_of_kin_relation = this.value;
			$$invalidate(22, next_of_kin_relation);
		}

		function input20_input_handler() {
			next_of_kin_contact = this.value;
			$$invalidate(23, next_of_kin_contact);
		}

		function input21_input_handler() {
			mother_first_name = this.value;
			$$invalidate(24, mother_first_name);
		}

		function input22_input_handler() {
			mother_surname = this.value;
			$$invalidate(25, mother_surname);
		}

		function input23_input_handler() {
			mother_email = this.value;
			$$invalidate(26, mother_email);
		}

		function input24_input_handler() {
			mother_phone = this.value;
			$$invalidate(27, mother_phone);
		}

		function input25_input_handler() {
			mother_alt_phone = this.value;
			$$invalidate(28, mother_alt_phone);
		}

		function input26_input_handler() {
			father_first_name = this.value;
			$$invalidate(29, father_first_name);
		}

		function input27_input_handler() {
			father_surname = this.value;
			$$invalidate(30, father_surname);
		}

		function input28_input_handler() {
			father_email = this.value;
			$$invalidate(31, father_email);
		}

		function input29_input_handler() {
			father_phone = this.value;
			$$invalidate(32, father_phone);
		}

		function input30_input_handler() {
			father_alt_phone = this.value;
			$$invalidate(33, father_alt_phone);
		}

		$$self.$$set = $$props => {
			if ('goTo' in $$props) $$invalidate(0, goTo = $$props.goTo);
		};

		return [
			goTo,
			name,
			surname,
			dob,
			registration_date,
			attendance_category,
			title,
			initials,
			gender,
			race,
			nationality,
			id_passport,
			highest_qualification,
			street_number,
			street_name,
			town,
			city,
			province,
			telephone,
			cell,
			email,
			next_of_kin_name,
			next_of_kin_relation,
			next_of_kin_contact,
			mother_first_name,
			mother_surname,
			mother_email,
			mother_phone,
			mother_alt_phone,
			father_first_name,
			father_surname,
			father_email,
			father_phone,
			father_alt_phone,
			saving,
			error,
			saveStudent,
			clearForm,
			click_handler,
			input0_input_handler,
			select0_change_handler,
			input1_input_handler,
			input2_input_handler,
			input3_input_handler,
			input4_input_handler,
			select1_change_handler,
			input5_input_handler,
			input6_input_handler,
			input7_input_handler,
			input8_input_handler,
			input9_input_handler,
			input10_input_handler,
			input11_input_handler,
			input12_input_handler,
			input13_input_handler,
			input14_input_handler,
			input15_input_handler,
			input16_input_handler,
			input17_input_handler,
			input18_input_handler,
			input19_input_handler,
			input20_input_handler,
			input21_input_handler,
			input22_input_handler,
			input23_input_handler,
			input24_input_handler,
			input25_input_handler,
			input26_input_handler,
			input27_input_handler,
			input28_input_handler,
			input29_input_handler,
			input30_input_handler
		];
	}

	class AddStudent extends SvelteComponent {
		constructor(options) {
			super();
			init(this, options, instance$4, create_fragment$4, safe_not_equal, { goTo: 0 }, null, [-1, -1, -1]);
		}
	}

	/* renderer\pages\EditStudent.svelte generated by Svelte v4.2.20 */

	function create_else_block$3(ctx) {
		let form;
		let div9;
		let h20;
		let t1;
		let div8;
		let div0;
		let label0;
		let t3;
		let input0;
		let t4;
		let div1;
		let label1;
		let t6;
		let input1;
		let t7;
		let div2;
		let label2;
		let t9;
		let input2;
		let t10;
		let div3;
		let label3;
		let t12;
		let select;
		let option0;
		let option1;
		let option2;
		let t16;
		let div4;
		let label4;
		let t18;
		let input3;
		let t19;
		let div5;
		let label5;
		let t21;
		let input4;
		let t22;
		let div6;
		let label6;
		let t24;
		let input5;
		let t25;
		let div7;
		let label7;
		let t27;
		let input6;
		let t28;
		let div19;
		let h21;
		let t30;
		let div18;
		let div10;
		let label8;
		let t32;
		let input7;
		let t33;
		let div11;
		let label9;
		let t35;
		let input8;
		let t36;
		let div12;
		let label10;
		let t38;
		let input9;
		let t39;
		let div13;
		let label11;
		let t41;
		let input10;
		let t42;
		let div14;
		let label12;
		let t44;
		let input11;
		let t45;
		let div15;
		let label13;
		let t47;
		let input12;
		let t48;
		let div16;
		let label14;
		let t50;
		let input13;
		let t51;
		let div17;
		let label15;
		let t53;
		let input14;
		let t54;
		let div24;
		let h22;
		let t56;
		let div23;
		let div20;
		let label16;
		let t58;
		let input15;
		let t59;
		let div21;
		let label17;
		let t61;
		let input16;
		let t62;
		let div22;
		let label18;
		let t64;
		let input17;
		let t65;
		let div31;
		let h23;
		let t67;
		let div30;
		let div25;
		let label19;
		let t69;
		let input18;
		let t70;
		let div26;
		let label20;
		let t72;
		let input19;
		let t73;
		let div27;
		let label21;
		let t75;
		let input20;
		let t76;
		let div28;
		let label22;
		let t78;
		let input21;
		let t79;
		let div29;
		let label23;
		let t81;
		let input22;
		let t82;
		let div38;
		let h24;
		let t84;
		let div37;
		let div32;
		let label24;
		let t86;
		let input23;
		let t87;
		let div33;
		let label25;
		let t89;
		let input24;
		let t90;
		let div34;
		let label26;
		let t92;
		let input25;
		let t93;
		let div35;
		let label27;
		let t95;
		let input26;
		let t96;
		let div36;
		let label28;
		let t98;
		let input27;
		let t99;
		let div41;
		let h25;
		let t101;
		let div40;
		let div39;
		let label29;
		let t103;
		let input28;
		let t104;
		let div42;
		let button0;
		let fontawesomeicon;
		let t105;
		let t106_value = (/*saving*/ ctx[2] ? "Saving..." : "Save Changes") + "";
		let t106;
		let t107;
		let button1;
		let current;
		let mounted;
		let dispose;
		fontawesomeicon = new FontAwesomeIcon({ props: { icon: faSave } });

		return {
			c() {
				form = element("form");
				div9 = element("div");
				h20 = element("h2");
				h20.textContent = "Learner Info";
				t1 = space();
				div8 = element("div");
				div0 = element("div");
				label0 = element("label");
				label0.textContent = "First Name";
				t3 = space();
				input0 = element("input");
				t4 = space();
				div1 = element("div");
				label1 = element("label");
				label1.textContent = "Surname";
				t6 = space();
				input1 = element("input");
				t7 = space();
				div2 = element("div");
				label2 = element("label");
				label2.textContent = "Initials";
				t9 = space();
				input2 = element("input");
				t10 = space();
				div3 = element("div");
				label3 = element("label");
				label3.textContent = "Gender";
				t12 = space();
				select = element("select");
				option0 = element("option");
				option0.textContent = "Select";
				option1 = element("option");
				option1.textContent = "M";
				option2 = element("option");
				option2.textContent = "F";
				t16 = space();
				div4 = element("div");
				label4 = element("label");
				label4.textContent = "Date of Birth";
				t18 = space();
				input3 = element("input");
				t19 = space();
				div5 = element("div");
				label5 = element("label");
				label5.textContent = "Nationality";
				t21 = space();
				input4 = element("input");
				t22 = space();
				div6 = element("div");
				label6 = element("label");
				label6.textContent = "ID / Passport";
				t24 = space();
				input5 = element("input");
				t25 = space();
				div7 = element("div");
				label7 = element("label");
				label7.textContent = "Highest Qualification";
				t27 = space();
				input6 = element("input");
				t28 = space();
				div19 = element("div");
				h21 = element("h2");
				h21.textContent = "Address";
				t30 = space();
				div18 = element("div");
				div10 = element("div");
				label8 = element("label");
				label8.textContent = "Street Number";
				t32 = space();
				input7 = element("input");
				t33 = space();
				div11 = element("div");
				label9 = element("label");
				label9.textContent = "Street Name";
				t35 = space();
				input8 = element("input");
				t36 = space();
				div12 = element("div");
				label10 = element("label");
				label10.textContent = "Town";
				t38 = space();
				input9 = element("input");
				t39 = space();
				div13 = element("div");
				label11 = element("label");
				label11.textContent = "City";
				t41 = space();
				input10 = element("input");
				t42 = space();
				div14 = element("div");
				label12 = element("label");
				label12.textContent = "Province";
				t44 = space();
				input11 = element("input");
				t45 = space();
				div15 = element("div");
				label13 = element("label");
				label13.textContent = "Telephone";
				t47 = space();
				input12 = element("input");
				t48 = space();
				div16 = element("div");
				label14 = element("label");
				label14.textContent = "Cell";
				t50 = space();
				input13 = element("input");
				t51 = space();
				div17 = element("div");
				label15 = element("label");
				label15.textContent = "Email";
				t53 = space();
				input14 = element("input");
				t54 = space();
				div24 = element("div");
				h22 = element("h2");
				h22.textContent = "Next of Kin";
				t56 = space();
				div23 = element("div");
				div20 = element("div");
				label16 = element("label");
				label16.textContent = "Name";
				t58 = space();
				input15 = element("input");
				t59 = space();
				div21 = element("div");
				label17 = element("label");
				label17.textContent = "Relation";
				t61 = space();
				input16 = element("input");
				t62 = space();
				div22 = element("div");
				label18 = element("label");
				label18.textContent = "Contact";
				t64 = space();
				input17 = element("input");
				t65 = space();
				div31 = element("div");
				h23 = element("h2");
				h23.textContent = "Mother";
				t67 = space();
				div30 = element("div");
				div25 = element("div");
				label19 = element("label");
				label19.textContent = "First Name";
				t69 = space();
				input18 = element("input");
				t70 = space();
				div26 = element("div");
				label20 = element("label");
				label20.textContent = "Surname";
				t72 = space();
				input19 = element("input");
				t73 = space();
				div27 = element("div");
				label21 = element("label");
				label21.textContent = "Email";
				t75 = space();
				input20 = element("input");
				t76 = space();
				div28 = element("div");
				label22 = element("label");
				label22.textContent = "Phone";
				t78 = space();
				input21 = element("input");
				t79 = space();
				div29 = element("div");
				label23 = element("label");
				label23.textContent = "Alt Phone";
				t81 = space();
				input22 = element("input");
				t82 = space();
				div38 = element("div");
				h24 = element("h2");
				h24.textContent = "Father";
				t84 = space();
				div37 = element("div");
				div32 = element("div");
				label24 = element("label");
				label24.textContent = "First Name";
				t86 = space();
				input23 = element("input");
				t87 = space();
				div33 = element("div");
				label25 = element("label");
				label25.textContent = "Surname";
				t89 = space();
				input24 = element("input");
				t90 = space();
				div34 = element("div");
				label26 = element("label");
				label26.textContent = "Email";
				t92 = space();
				input25 = element("input");
				t93 = space();
				div35 = element("div");
				label27 = element("label");
				label27.textContent = "Phone";
				t95 = space();
				input26 = element("input");
				t96 = space();
				div36 = element("div");
				label28 = element("label");
				label28.textContent = "Alt Phone";
				t98 = space();
				input27 = element("input");
				t99 = space();
				div41 = element("div");
				h25 = element("h2");
				h25.textContent = "Status";
				t101 = space();
				div40 = element("div");
				div39 = element("div");
				label29 = element("label");
				label29.textContent = "Active";
				t103 = space();
				input28 = element("input");
				t104 = space();
				div42 = element("div");
				button0 = element("button");
				create_component(fontawesomeicon.$$.fragment);
				t105 = space();
				t106 = text(t106_value);
				t107 = space();
				button1 = element("button");
				button1.textContent = "Cancel";
				attr(h20, "class", "svelte-hvdddk");
				attr(input0, "class", "svelte-hvdddk");
				attr(div0, "class", "field svelte-hvdddk");
				attr(input1, "class", "svelte-hvdddk");
				attr(div1, "class", "field svelte-hvdddk");
				attr(input2, "class", "svelte-hvdddk");
				attr(div2, "class", "field svelte-hvdddk");
				option0.__value = "";
				set_input_value(option0, option0.__value);
				option1.__value = "M";
				set_input_value(option1, option1.__value);
				option2.__value = "F";
				set_input_value(option2, option2.__value);
				attr(select, "class", "svelte-hvdddk");
				if (/*gender*/ ctx[7] === void 0) add_render_callback(() => /*select_change_handler*/ ctx[40].call(select));
				attr(div3, "class", "field svelte-hvdddk");
				attr(input3, "type", "date");
				attr(input3, "class", "svelte-hvdddk");
				attr(div4, "class", "field svelte-hvdddk");
				attr(input4, "class", "svelte-hvdddk");
				attr(div5, "class", "field svelte-hvdddk");
				attr(input5, "class", "svelte-hvdddk");
				attr(div6, "class", "field svelte-hvdddk");
				attr(input6, "class", "svelte-hvdddk");
				attr(div7, "class", "field svelte-hvdddk");
				attr(div8, "class", "form-grid svelte-hvdddk");
				attr(div9, "class", "form-section svelte-hvdddk");
				attr(h21, "class", "svelte-hvdddk");
				attr(input7, "class", "svelte-hvdddk");
				attr(div10, "class", "field svelte-hvdddk");
				attr(input8, "class", "svelte-hvdddk");
				attr(div11, "class", "field svelte-hvdddk");
				attr(input9, "class", "svelte-hvdddk");
				attr(div12, "class", "field svelte-hvdddk");
				attr(input10, "class", "svelte-hvdddk");
				attr(div13, "class", "field svelte-hvdddk");
				attr(input11, "class", "svelte-hvdddk");
				attr(div14, "class", "field svelte-hvdddk");
				attr(input12, "class", "svelte-hvdddk");
				attr(div15, "class", "field svelte-hvdddk");
				attr(input13, "class", "svelte-hvdddk");
				attr(div16, "class", "field svelte-hvdddk");
				attr(input14, "type", "email");
				attr(input14, "class", "svelte-hvdddk");
				attr(div17, "class", "field svelte-hvdddk");
				attr(div18, "class", "form-grid svelte-hvdddk");
				attr(div19, "class", "form-section svelte-hvdddk");
				attr(h22, "class", "svelte-hvdddk");
				attr(input15, "class", "svelte-hvdddk");
				attr(div20, "class", "field svelte-hvdddk");
				attr(input16, "class", "svelte-hvdddk");
				attr(div21, "class", "field svelte-hvdddk");
				attr(input17, "class", "svelte-hvdddk");
				attr(div22, "class", "field svelte-hvdddk");
				attr(div23, "class", "form-grid svelte-hvdddk");
				attr(div24, "class", "form-section svelte-hvdddk");
				attr(h23, "class", "svelte-hvdddk");
				attr(input18, "class", "svelte-hvdddk");
				attr(div25, "class", "field svelte-hvdddk");
				attr(input19, "class", "svelte-hvdddk");
				attr(div26, "class", "field svelte-hvdddk");
				attr(input20, "class", "svelte-hvdddk");
				attr(div27, "class", "field svelte-hvdddk");
				attr(input21, "class", "svelte-hvdddk");
				attr(div28, "class", "field svelte-hvdddk");
				attr(input22, "class", "svelte-hvdddk");
				attr(div29, "class", "field svelte-hvdddk");
				attr(div30, "class", "form-grid svelte-hvdddk");
				attr(div31, "class", "form-section svelte-hvdddk");
				attr(h24, "class", "svelte-hvdddk");
				attr(input23, "class", "svelte-hvdddk");
				attr(div32, "class", "field svelte-hvdddk");
				attr(input24, "class", "svelte-hvdddk");
				attr(div33, "class", "field svelte-hvdddk");
				attr(input25, "class", "svelte-hvdddk");
				attr(div34, "class", "field svelte-hvdddk");
				attr(input26, "class", "svelte-hvdddk");
				attr(div35, "class", "field svelte-hvdddk");
				attr(input27, "class", "svelte-hvdddk");
				attr(div36, "class", "field svelte-hvdddk");
				attr(div37, "class", "form-grid svelte-hvdddk");
				attr(div38, "class", "form-section svelte-hvdddk");
				attr(h25, "class", "svelte-hvdddk");
				attr(input28, "type", "checkbox");
				attr(input28, "class", "svelte-hvdddk");
				attr(div39, "class", "field svelte-hvdddk");
				attr(div40, "class", "form-grid svelte-hvdddk");
				attr(div41, "class", "form-section svelte-hvdddk");
				attr(button0, "type", "submit");
				attr(button0, "class", "save svelte-hvdddk");
				button0.disabled = /*saving*/ ctx[2];
				attr(button1, "type", "button");
				attr(button1, "class", "clear svelte-hvdddk");
				attr(div42, "class", "actions svelte-hvdddk");
			},
			m(target, anchor) {
				insert(target, form, anchor);
				append(form, div9);
				append(div9, h20);
				append(div9, t1);
				append(div9, div8);
				append(div8, div0);
				append(div0, label0);
				append(div0, t3);
				append(div0, input0);
				set_input_value(input0, /*name*/ ctx[4]);
				append(div8, t4);
				append(div8, div1);
				append(div1, label1);
				append(div1, t6);
				append(div1, input1);
				set_input_value(input1, /*surname*/ ctx[5]);
				append(div8, t7);
				append(div8, div2);
				append(div2, label2);
				append(div2, t9);
				append(div2, input2);
				set_input_value(input2, /*initials*/ ctx[6]);
				append(div8, t10);
				append(div8, div3);
				append(div3, label3);
				append(div3, t12);
				append(div3, select);
				append(select, option0);
				append(select, option1);
				append(select, option2);
				select_option(select, /*gender*/ ctx[7], true);
				append(div8, t16);
				append(div8, div4);
				append(div4, label4);
				append(div4, t18);
				append(div4, input3);
				set_input_value(input3, /*dob*/ ctx[8]);
				append(div8, t19);
				append(div8, div5);
				append(div5, label5);
				append(div5, t21);
				append(div5, input4);
				set_input_value(input4, /*nationality*/ ctx[9]);
				append(div8, t22);
				append(div8, div6);
				append(div6, label6);
				append(div6, t24);
				append(div6, input5);
				set_input_value(input5, /*idPassport*/ ctx[10]);
				append(div8, t25);
				append(div8, div7);
				append(div7, label7);
				append(div7, t27);
				append(div7, input6);
				set_input_value(input6, /*highestQualification*/ ctx[11]);
				append(form, t28);
				append(form, div19);
				append(div19, h21);
				append(div19, t30);
				append(div19, div18);
				append(div18, div10);
				append(div10, label8);
				append(div10, t32);
				append(div10, input7);
				set_input_value(input7, /*streetNumber*/ ctx[12]);
				append(div18, t33);
				append(div18, div11);
				append(div11, label9);
				append(div11, t35);
				append(div11, input8);
				set_input_value(input8, /*streetName*/ ctx[13]);
				append(div18, t36);
				append(div18, div12);
				append(div12, label10);
				append(div12, t38);
				append(div12, input9);
				set_input_value(input9, /*town*/ ctx[14]);
				append(div18, t39);
				append(div18, div13);
				append(div13, label11);
				append(div13, t41);
				append(div13, input10);
				set_input_value(input10, /*city*/ ctx[15]);
				append(div18, t42);
				append(div18, div14);
				append(div14, label12);
				append(div14, t44);
				append(div14, input11);
				set_input_value(input11, /*province*/ ctx[16]);
				append(div18, t45);
				append(div18, div15);
				append(div15, label13);
				append(div15, t47);
				append(div15, input12);
				set_input_value(input12, /*telephone*/ ctx[17]);
				append(div18, t48);
				append(div18, div16);
				append(div16, label14);
				append(div16, t50);
				append(div16, input13);
				set_input_value(input13, /*cell*/ ctx[18]);
				append(div18, t51);
				append(div18, div17);
				append(div17, label15);
				append(div17, t53);
				append(div17, input14);
				set_input_value(input14, /*email*/ ctx[19]);
				append(form, t54);
				append(form, div24);
				append(div24, h22);
				append(div24, t56);
				append(div24, div23);
				append(div23, div20);
				append(div20, label16);
				append(div20, t58);
				append(div20, input15);
				set_input_value(input15, /*nextOfKinName*/ ctx[20]);
				append(div23, t59);
				append(div23, div21);
				append(div21, label17);
				append(div21, t61);
				append(div21, input16);
				set_input_value(input16, /*nextOfKinRelation*/ ctx[21]);
				append(div23, t62);
				append(div23, div22);
				append(div22, label18);
				append(div22, t64);
				append(div22, input17);
				set_input_value(input17, /*nextOfKinContact*/ ctx[22]);
				append(form, t65);
				append(form, div31);
				append(div31, h23);
				append(div31, t67);
				append(div31, div30);
				append(div30, div25);
				append(div25, label19);
				append(div25, t69);
				append(div25, input18);
				set_input_value(input18, /*motherFirstName*/ ctx[23]);
				append(div30, t70);
				append(div30, div26);
				append(div26, label20);
				append(div26, t72);
				append(div26, input19);
				set_input_value(input19, /*motherSurname*/ ctx[24]);
				append(div30, t73);
				append(div30, div27);
				append(div27, label21);
				append(div27, t75);
				append(div27, input20);
				set_input_value(input20, /*motherEmail*/ ctx[25]);
				append(div30, t76);
				append(div30, div28);
				append(div28, label22);
				append(div28, t78);
				append(div28, input21);
				set_input_value(input21, /*motherPhone*/ ctx[26]);
				append(div30, t79);
				append(div30, div29);
				append(div29, label23);
				append(div29, t81);
				append(div29, input22);
				set_input_value(input22, /*motherAltPhone*/ ctx[27]);
				append(form, t82);
				append(form, div38);
				append(div38, h24);
				append(div38, t84);
				append(div38, div37);
				append(div37, div32);
				append(div32, label24);
				append(div32, t86);
				append(div32, input23);
				set_input_value(input23, /*fatherFirstName*/ ctx[28]);
				append(div37, t87);
				append(div37, div33);
				append(div33, label25);
				append(div33, t89);
				append(div33, input24);
				set_input_value(input24, /*fatherSurname*/ ctx[29]);
				append(div37, t90);
				append(div37, div34);
				append(div34, label26);
				append(div34, t92);
				append(div34, input25);
				set_input_value(input25, /*fatherEmail*/ ctx[30]);
				append(div37, t93);
				append(div37, div35);
				append(div35, label27);
				append(div35, t95);
				append(div35, input26);
				set_input_value(input26, /*fatherPhone*/ ctx[31]);
				append(div37, t96);
				append(div37, div36);
				append(div36, label28);
				append(div36, t98);
				append(div36, input27);
				set_input_value(input27, /*fatherAltPhone*/ ctx[32]);
				append(form, t99);
				append(form, div41);
				append(div41, h25);
				append(div41, t101);
				append(div41, div40);
				append(div40, div39);
				append(div39, label29);
				append(div39, t103);
				append(div39, input28);
				input28.checked = /*isActive*/ ctx[33];
				append(form, t104);
				append(form, div42);
				append(div42, button0);
				mount_component(fontawesomeicon, button0, null);
				append(button0, t105);
				append(button0, t106);
				append(div42, t107);
				append(div42, button1);
				current = true;

				if (!mounted) {
					dispose = [
						listen(input0, "input", /*input0_input_handler*/ ctx[37]),
						listen(input1, "input", /*input1_input_handler*/ ctx[38]),
						listen(input2, "input", /*input2_input_handler*/ ctx[39]),
						listen(select, "change", /*select_change_handler*/ ctx[40]),
						listen(input3, "input", /*input3_input_handler*/ ctx[41]),
						listen(input4, "input", /*input4_input_handler*/ ctx[42]),
						listen(input5, "input", /*input5_input_handler*/ ctx[43]),
						listen(input6, "input", /*input6_input_handler*/ ctx[44]),
						listen(input7, "input", /*input7_input_handler*/ ctx[45]),
						listen(input8, "input", /*input8_input_handler*/ ctx[46]),
						listen(input9, "input", /*input9_input_handler*/ ctx[47]),
						listen(input10, "input", /*input10_input_handler*/ ctx[48]),
						listen(input11, "input", /*input11_input_handler*/ ctx[49]),
						listen(input12, "input", /*input12_input_handler*/ ctx[50]),
						listen(input13, "input", /*input13_input_handler*/ ctx[51]),
						listen(input14, "input", /*input14_input_handler*/ ctx[52]),
						listen(input15, "input", /*input15_input_handler*/ ctx[53]),
						listen(input16, "input", /*input16_input_handler*/ ctx[54]),
						listen(input17, "input", /*input17_input_handler*/ ctx[55]),
						listen(input18, "input", /*input18_input_handler*/ ctx[56]),
						listen(input19, "input", /*input19_input_handler*/ ctx[57]),
						listen(input20, "input", /*input20_input_handler*/ ctx[58]),
						listen(input21, "input", /*input21_input_handler*/ ctx[59]),
						listen(input22, "input", /*input22_input_handler*/ ctx[60]),
						listen(input23, "input", /*input23_input_handler*/ ctx[61]),
						listen(input24, "input", /*input24_input_handler*/ ctx[62]),
						listen(input25, "input", /*input25_input_handler*/ ctx[63]),
						listen(input26, "input", /*input26_input_handler*/ ctx[64]),
						listen(input27, "input", /*input27_input_handler*/ ctx[65]),
						listen(input28, "change", /*input28_change_handler*/ ctx[66]),
						listen(button1, "click", /*click_handler_1*/ ctx[67]),
						listen(form, "submit", prevent_default(/*saveStudent*/ ctx[34]))
					];

					mounted = true;
				}
			},
			p(ctx, dirty) {
				if (dirty[0] & /*name*/ 16 && input0.value !== /*name*/ ctx[4]) {
					set_input_value(input0, /*name*/ ctx[4]);
				}

				if (dirty[0] & /*surname*/ 32 && input1.value !== /*surname*/ ctx[5]) {
					set_input_value(input1, /*surname*/ ctx[5]);
				}

				if (dirty[0] & /*initials*/ 64 && input2.value !== /*initials*/ ctx[6]) {
					set_input_value(input2, /*initials*/ ctx[6]);
				}

				if (dirty[0] & /*gender*/ 128) {
					select_option(select, /*gender*/ ctx[7]);
				}

				if (dirty[0] & /*dob*/ 256) {
					set_input_value(input3, /*dob*/ ctx[8]);
				}

				if (dirty[0] & /*nationality*/ 512 && input4.value !== /*nationality*/ ctx[9]) {
					set_input_value(input4, /*nationality*/ ctx[9]);
				}

				if (dirty[0] & /*idPassport*/ 1024 && input5.value !== /*idPassport*/ ctx[10]) {
					set_input_value(input5, /*idPassport*/ ctx[10]);
				}

				if (dirty[0] & /*highestQualification*/ 2048 && input6.value !== /*highestQualification*/ ctx[11]) {
					set_input_value(input6, /*highestQualification*/ ctx[11]);
				}

				if (dirty[0] & /*streetNumber*/ 4096 && input7.value !== /*streetNumber*/ ctx[12]) {
					set_input_value(input7, /*streetNumber*/ ctx[12]);
				}

				if (dirty[0] & /*streetName*/ 8192 && input8.value !== /*streetName*/ ctx[13]) {
					set_input_value(input8, /*streetName*/ ctx[13]);
				}

				if (dirty[0] & /*town*/ 16384 && input9.value !== /*town*/ ctx[14]) {
					set_input_value(input9, /*town*/ ctx[14]);
				}

				if (dirty[0] & /*city*/ 32768 && input10.value !== /*city*/ ctx[15]) {
					set_input_value(input10, /*city*/ ctx[15]);
				}

				if (dirty[0] & /*province*/ 65536 && input11.value !== /*province*/ ctx[16]) {
					set_input_value(input11, /*province*/ ctx[16]);
				}

				if (dirty[0] & /*telephone*/ 131072 && input12.value !== /*telephone*/ ctx[17]) {
					set_input_value(input12, /*telephone*/ ctx[17]);
				}

				if (dirty[0] & /*cell*/ 262144 && input13.value !== /*cell*/ ctx[18]) {
					set_input_value(input13, /*cell*/ ctx[18]);
				}

				if (dirty[0] & /*email*/ 524288 && input14.value !== /*email*/ ctx[19]) {
					set_input_value(input14, /*email*/ ctx[19]);
				}

				if (dirty[0] & /*nextOfKinName*/ 1048576 && input15.value !== /*nextOfKinName*/ ctx[20]) {
					set_input_value(input15, /*nextOfKinName*/ ctx[20]);
				}

				if (dirty[0] & /*nextOfKinRelation*/ 2097152 && input16.value !== /*nextOfKinRelation*/ ctx[21]) {
					set_input_value(input16, /*nextOfKinRelation*/ ctx[21]);
				}

				if (dirty[0] & /*nextOfKinContact*/ 4194304 && input17.value !== /*nextOfKinContact*/ ctx[22]) {
					set_input_value(input17, /*nextOfKinContact*/ ctx[22]);
				}

				if (dirty[0] & /*motherFirstName*/ 8388608 && input18.value !== /*motherFirstName*/ ctx[23]) {
					set_input_value(input18, /*motherFirstName*/ ctx[23]);
				}

				if (dirty[0] & /*motherSurname*/ 16777216 && input19.value !== /*motherSurname*/ ctx[24]) {
					set_input_value(input19, /*motherSurname*/ ctx[24]);
				}

				if (dirty[0] & /*motherEmail*/ 33554432 && input20.value !== /*motherEmail*/ ctx[25]) {
					set_input_value(input20, /*motherEmail*/ ctx[25]);
				}

				if (dirty[0] & /*motherPhone*/ 67108864 && input21.value !== /*motherPhone*/ ctx[26]) {
					set_input_value(input21, /*motherPhone*/ ctx[26]);
				}

				if (dirty[0] & /*motherAltPhone*/ 134217728 && input22.value !== /*motherAltPhone*/ ctx[27]) {
					set_input_value(input22, /*motherAltPhone*/ ctx[27]);
				}

				if (dirty[0] & /*fatherFirstName*/ 268435456 && input23.value !== /*fatherFirstName*/ ctx[28]) {
					set_input_value(input23, /*fatherFirstName*/ ctx[28]);
				}

				if (dirty[0] & /*fatherSurname*/ 536870912 && input24.value !== /*fatherSurname*/ ctx[29]) {
					set_input_value(input24, /*fatherSurname*/ ctx[29]);
				}

				if (dirty[0] & /*fatherEmail*/ 1073741824 && input25.value !== /*fatherEmail*/ ctx[30]) {
					set_input_value(input25, /*fatherEmail*/ ctx[30]);
				}

				if (dirty[1] & /*fatherPhone*/ 1 && input26.value !== /*fatherPhone*/ ctx[31]) {
					set_input_value(input26, /*fatherPhone*/ ctx[31]);
				}

				if (dirty[1] & /*fatherAltPhone*/ 2 && input27.value !== /*fatherAltPhone*/ ctx[32]) {
					set_input_value(input27, /*fatherAltPhone*/ ctx[32]);
				}

				if (dirty[1] & /*isActive*/ 4) {
					input28.checked = /*isActive*/ ctx[33];
				}

				if ((!current || dirty[0] & /*saving*/ 4) && t106_value !== (t106_value = (/*saving*/ ctx[2] ? "Saving..." : "Save Changes") + "")) set_data(t106, t106_value);

				if (!current || dirty[0] & /*saving*/ 4) {
					button0.disabled = /*saving*/ ctx[2];
				}
			},
			i(local) {
				if (current) return;
				transition_in(fontawesomeicon.$$.fragment, local);
				current = true;
			},
			o(local) {
				transition_out(fontawesomeicon.$$.fragment, local);
				current = false;
			},
			d(detaching) {
				if (detaching) {
					detach(form);
				}

				destroy_component(fontawesomeicon);
				mounted = false;
				run_all(dispose);
			}
		};
	}

	// (216:18) 
	function create_if_block_1$3(ctx) {
		let p;
		let t;

		return {
			c() {
				p = element("p");
				t = text(/*error*/ ctx[3]);
				attr(p, "class", "hint error svelte-hvdddk");
			},
			m(target, anchor) {
				insert(target, p, anchor);
				append(p, t);
			},
			p(ctx, dirty) {
				if (dirty[0] & /*error*/ 8) set_data(t, /*error*/ ctx[3]);
			},
			i: noop$3,
			o: noop$3,
			d(detaching) {
				if (detaching) {
					detach(p);
				}
			}
		};
	}

	// (214:2) {#if loading}
	function create_if_block$3(ctx) {
		let p;

		return {
			c() {
				p = element("p");
				p.textContent = "Loading learner data...";
				attr(p, "class", "hint svelte-hvdddk");
			},
			m(target, anchor) {
				insert(target, p, anchor);
			},
			p: noop$3,
			i: noop$3,
			o: noop$3,
			d(detaching) {
				if (detaching) {
					detach(p);
				}
			}
		};
	}

	function create_fragment$3(ctx) {
		let div;
		let h1;
		let t1;
		let button;
		let fontawesomeicon;
		let t2;
		let t3;
		let current_block_type_index;
		let if_block;
		let current;
		let mounted;
		let dispose;
		fontawesomeicon = new FontAwesomeIcon({ props: { icon: faArrowLeft } });
		const if_block_creators = [create_if_block$3, create_if_block_1$3, create_else_block$3];
		const if_blocks = [];

		function select_block_type(ctx, dirty) {
			if (/*loading*/ ctx[1]) return 0;
			if (/*error*/ ctx[3]) return 1;
			return 2;
		}

		current_block_type_index = select_block_type(ctx);
		if_block = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);

		return {
			c() {
				div = element("div");
				h1 = element("h1");
				h1.textContent = "Edit Learner";
				t1 = space();
				button = element("button");
				create_component(fontawesomeicon.$$.fragment);
				t2 = text(" Back");
				t3 = space();
				if_block.c();
				attr(h1, "class", "svelte-hvdddk");
				attr(button, "class", "back-btn svelte-hvdddk");
				attr(div, "class", "form-page svelte-hvdddk");
			},
			m(target, anchor) {
				insert(target, div, anchor);
				append(div, h1);
				append(div, t1);
				append(div, button);
				mount_component(fontawesomeicon, button, null);
				append(button, t2);
				append(div, t3);
				if_blocks[current_block_type_index].m(div, null);
				current = true;

				if (!mounted) {
					dispose = listen(button, "click", /*click_handler*/ ctx[36]);
					mounted = true;
				}
			},
			p(ctx, dirty) {
				let previous_block_index = current_block_type_index;
				current_block_type_index = select_block_type(ctx);

				if (current_block_type_index === previous_block_index) {
					if_blocks[current_block_type_index].p(ctx, dirty);
				} else {
					group_outros();

					transition_out(if_blocks[previous_block_index], 1, 1, () => {
						if_blocks[previous_block_index] = null;
					});

					check_outros();
					if_block = if_blocks[current_block_type_index];

					if (!if_block) {
						if_block = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);
						if_block.c();
					} else {
						if_block.p(ctx, dirty);
					}

					transition_in(if_block, 1);
					if_block.m(div, null);
				}
			},
			i(local) {
				if (current) return;
				transition_in(fontawesomeicon.$$.fragment, local);
				transition_in(if_block);
				current = true;
			},
			o(local) {
				transition_out(fontawesomeicon.$$.fragment, local);
				transition_out(if_block);
				current = false;
			},
			d(detaching) {
				if (detaching) {
					detach(div);
				}

				destroy_component(fontawesomeicon);
				if_blocks[current_block_type_index].d();
				mounted = false;
				dispose();
			}
		};
	}

	function instance$3($$self, $$props, $$invalidate) {
		let { studentId } = $$props;
		let { goTo } = $$props;
		let loading = true;
		let saving = false;
		let error = null;

		// ────────────── FIELDS ──────────────
		let registrationDate = "";

		let attendanceCategory = "";
		let title = "";
		let year = "";
		let name = "";
		let surname = "";
		let initials = "";
		let gender = "";
		let race = "";
		let dob = "";
		let nationality = "";
		let idPassport = "";
		let highestQualification = "";
		let streetNumber = "";
		let streetName = "";
		let town = "";
		let city = "";
		let province = "";
		let telephone = "";
		let cell = "";
		let email = "";
		let nextOfKinName = "";
		let nextOfKinRelation = "";
		let nextOfKinContact = "";
		let motherFirstName = "";
		let motherSurname = "";
		let motherEmail = "";
		let motherPhone = "";
		let motherAltPhone = "";
		let fatherFirstName = "";
		let fatherSurname = "";
		let fatherEmail = "";
		let fatherPhone = "";
		let fatherAltPhone = "";
		let isActive = true;

		// ────────────── VALIDATION ──────────────
		function validateAllFields() {
			const requiredFields = [
				["registration date", registrationDate],
				["attendance category", attendanceCategory],
				["first name", name],
				["surname", surname],
				["gender", gender],
				["date of birth", dob],
				["street number", streetNumber],
				["street name", streetName],
				["town", town],
				["city", city],
				["province", province],
				["cell number", cell],
				["email", email]
			];

			for (const [label, value] of requiredFields) {
				if (!value || String(value).trim() === "") {
					$$invalidate(3, error = `Missing required field: ${label}`);
					return false;
				}
			}

			return true;
		}

		// ────────────── LOAD STUDENT ──────────────
		onMount(async () => {
			if (!studentId) {
				$$invalidate(3, error = "No student ID provided");
				$$invalidate(1, loading = false);
				return;
			}

			try {
				const data = await window.api.getStudentById(studentId);

				if (!data) {
					$$invalidate(3, error = "Student not found");
					$$invalidate(1, loading = false);
					return;
				}

				// MAP DATA WITH FALLBACKS
				registrationDate = data.registration_date ?? "";

				attendanceCategory = data.attendance_category ?? "";
				title = data.title ?? "";
				year = data.year ?? new Date().getFullYear();
				$$invalidate(4, name = data.name ?? "");
				$$invalidate(5, surname = data.surname ?? "");
				$$invalidate(6, initials = data.initials ?? "");
				$$invalidate(7, gender = data.gender ?? "");
				race = data.race ?? "";
				$$invalidate(8, dob = data.dob ?? "");
				$$invalidate(9, nationality = data.nationality ?? "");
				$$invalidate(10, idPassport = data.id_passport ?? "");
				$$invalidate(11, highestQualification = data.highest_qualification ?? "");
				$$invalidate(12, streetNumber = data.street_number ?? "");
				$$invalidate(13, streetName = data.street_name ?? "");
				$$invalidate(14, town = data.town ?? "");
				$$invalidate(15, city = data.city ?? "");
				$$invalidate(16, province = data.province ?? "");
				$$invalidate(17, telephone = data.telephone ?? "");
				$$invalidate(18, cell = data.cell ?? "");
				$$invalidate(19, email = data.email ?? "");
				$$invalidate(20, nextOfKinName = data.next_of_kin_name ?? "");
				$$invalidate(21, nextOfKinRelation = data.next_of_kin_relation ?? "");
				$$invalidate(22, nextOfKinContact = data.next_of_kin_contact ?? "");
				$$invalidate(23, motherFirstName = data.mother_first_name ?? "");
				$$invalidate(24, motherSurname = data.mother_surname ?? "");
				$$invalidate(25, motherEmail = data.mother_email ?? "");
				$$invalidate(26, motherPhone = data.mother_phone ?? "");
				$$invalidate(27, motherAltPhone = data.mother_alt_phone ?? "");
				$$invalidate(28, fatherFirstName = data.father_first_name ?? "");
				$$invalidate(29, fatherSurname = data.father_surname ?? "");
				$$invalidate(30, fatherEmail = data.father_email ?? "");
				$$invalidate(31, fatherPhone = data.father_phone ?? "");
				$$invalidate(32, fatherAltPhone = data.father_alt_phone ?? "");
				$$invalidate(33, isActive = !!data.is_active);
			} catch {
				$$invalidate(3, error = "Failed to load learner data");
			} finally {
				$$invalidate(1, loading = false);
			}
		});

		// ────────────── SAVE STUDENT ──────────────
		async function saveStudent() {
			$$invalidate(3, error = null);
			if (!validateAllFields()) return;
			$$invalidate(2, saving = true);

			try {
				await window.api.updateStudent({
					student: {
						id: studentId,
						registrationDate: registrationDate || new Date().toISOString().split("T")[0],
						attendanceCategory: attendanceCategory || null,
						title: title || null,
						year: year || new Date().getFullYear(),
						name,
						surname,
						initials: initials || null,
						gender: gender || null,
						race: race || null,
						dob,
						nationality: nationality || null,
						idPassport: idPassport || null,
						highestQualification: highestQualification || null,
						streetNumber: streetNumber || null,
						streetName: streetName || null,
						town: town || null,
						city: city || null,
						province: province || null,
						telephone: telephone || null,
						cell,
						email,
						nextOfKinName: nextOfKinName || null,
						nextOfKinRelation: nextOfKinRelation || null,
						nextOfKinContact: nextOfKinContact || null,
						motherFirstName: motherFirstName || null,
						motherSurname: motherSurname || null,
						motherEmail: motherEmail || null,
						motherPhone: motherPhone || null,
						motherAltPhone: motherAltPhone || null,
						fatherFirstName: fatherFirstName || null,
						fatherSurname: fatherSurname || null,
						fatherEmail: fatherEmail || null,
						fatherPhone: fatherPhone || null,
						fatherAltPhone: fatherAltPhone || null,
						isActive: isActive ? 1 : 0
					}
				});

				alert("Learner updated successfully ✓");
				goTo("Students");
			} catch {
				$$invalidate(3, error = "Failed to save changes");
			} finally {
				$$invalidate(2, saving = false);
			}
		}

		const click_handler = () => goTo("Students");

		function input0_input_handler() {
			name = this.value;
			$$invalidate(4, name);
		}

		function input1_input_handler() {
			surname = this.value;
			$$invalidate(5, surname);
		}

		function input2_input_handler() {
			initials = this.value;
			$$invalidate(6, initials);
		}

		function select_change_handler() {
			gender = select_value(this);
			$$invalidate(7, gender);
		}

		function input3_input_handler() {
			dob = this.value;
			$$invalidate(8, dob);
		}

		function input4_input_handler() {
			nationality = this.value;
			$$invalidate(9, nationality);
		}

		function input5_input_handler() {
			idPassport = this.value;
			$$invalidate(10, idPassport);
		}

		function input6_input_handler() {
			highestQualification = this.value;
			$$invalidate(11, highestQualification);
		}

		function input7_input_handler() {
			streetNumber = this.value;
			$$invalidate(12, streetNumber);
		}

		function input8_input_handler() {
			streetName = this.value;
			$$invalidate(13, streetName);
		}

		function input9_input_handler() {
			town = this.value;
			$$invalidate(14, town);
		}

		function input10_input_handler() {
			city = this.value;
			$$invalidate(15, city);
		}

		function input11_input_handler() {
			province = this.value;
			$$invalidate(16, province);
		}

		function input12_input_handler() {
			telephone = this.value;
			$$invalidate(17, telephone);
		}

		function input13_input_handler() {
			cell = this.value;
			$$invalidate(18, cell);
		}

		function input14_input_handler() {
			email = this.value;
			$$invalidate(19, email);
		}

		function input15_input_handler() {
			nextOfKinName = this.value;
			$$invalidate(20, nextOfKinName);
		}

		function input16_input_handler() {
			nextOfKinRelation = this.value;
			$$invalidate(21, nextOfKinRelation);
		}

		function input17_input_handler() {
			nextOfKinContact = this.value;
			$$invalidate(22, nextOfKinContact);
		}

		function input18_input_handler() {
			motherFirstName = this.value;
			$$invalidate(23, motherFirstName);
		}

		function input19_input_handler() {
			motherSurname = this.value;
			$$invalidate(24, motherSurname);
		}

		function input20_input_handler() {
			motherEmail = this.value;
			$$invalidate(25, motherEmail);
		}

		function input21_input_handler() {
			motherPhone = this.value;
			$$invalidate(26, motherPhone);
		}

		function input22_input_handler() {
			motherAltPhone = this.value;
			$$invalidate(27, motherAltPhone);
		}

		function input23_input_handler() {
			fatherFirstName = this.value;
			$$invalidate(28, fatherFirstName);
		}

		function input24_input_handler() {
			fatherSurname = this.value;
			$$invalidate(29, fatherSurname);
		}

		function input25_input_handler() {
			fatherEmail = this.value;
			$$invalidate(30, fatherEmail);
		}

		function input26_input_handler() {
			fatherPhone = this.value;
			$$invalidate(31, fatherPhone);
		}

		function input27_input_handler() {
			fatherAltPhone = this.value;
			$$invalidate(32, fatherAltPhone);
		}

		function input28_change_handler() {
			isActive = this.checked;
			$$invalidate(33, isActive);
		}

		const click_handler_1 = () => goTo("Students");

		$$self.$$set = $$props => {
			if ('studentId' in $$props) $$invalidate(35, studentId = $$props.studentId);
			if ('goTo' in $$props) $$invalidate(0, goTo = $$props.goTo);
		};

		return [
			goTo,
			loading,
			saving,
			error,
			name,
			surname,
			initials,
			gender,
			dob,
			nationality,
			idPassport,
			highestQualification,
			streetNumber,
			streetName,
			town,
			city,
			province,
			telephone,
			cell,
			email,
			nextOfKinName,
			nextOfKinRelation,
			nextOfKinContact,
			motherFirstName,
			motherSurname,
			motherEmail,
			motherPhone,
			motherAltPhone,
			fatherFirstName,
			fatherSurname,
			fatherEmail,
			fatherPhone,
			fatherAltPhone,
			isActive,
			saveStudent,
			studentId,
			click_handler,
			input0_input_handler,
			input1_input_handler,
			input2_input_handler,
			select_change_handler,
			input3_input_handler,
			input4_input_handler,
			input5_input_handler,
			input6_input_handler,
			input7_input_handler,
			input8_input_handler,
			input9_input_handler,
			input10_input_handler,
			input11_input_handler,
			input12_input_handler,
			input13_input_handler,
			input14_input_handler,
			input15_input_handler,
			input16_input_handler,
			input17_input_handler,
			input18_input_handler,
			input19_input_handler,
			input20_input_handler,
			input21_input_handler,
			input22_input_handler,
			input23_input_handler,
			input24_input_handler,
			input25_input_handler,
			input26_input_handler,
			input27_input_handler,
			input28_change_handler,
			click_handler_1
		];
	}

	class EditStudent extends SvelteComponent {
		constructor(options) {
			super();
			init(this, options, instance$3, create_fragment$3, safe_not_equal, { studentId: 35, goTo: 0 }, null, [-1, -1, -1]);
		}
	}

	/* renderer\pages\StudentDetail.svelte generated by Svelte v4.2.20 */

	function create_else_block$2(ctx) {
		let p;

		return {
			c() {
				p = element("p");
				p.textContent = "Student not found";
				attr(p, "class", "state-text error svelte-wnj3fc");
			},
			m(target, anchor) {
				insert(target, p, anchor);
			},
			p: noop$3,
			d(detaching) {
				if (detaching) {
					detach(p);
				}
			}
		};
	}

	// (83:20) 
	function create_if_block_2$1(ctx) {
		let div0;
		let h30;
		let t1;
		let table0;
		let tr0;
		let td0;
		let td1;
		let t3_value = /*show*/ ctx[4](/*student*/ ctx[1].student_number) + "";
		let t3;
		let t4;
		let tr1;
		let td2;
		let td3;
		let t6_value = /*show*/ ctx[4](/*student*/ ctx[1].name) + "";
		let t6;
		let t7;
		let t8_value = /*show*/ ctx[4](/*student*/ ctx[1].surname) + "";
		let t8;
		let t9;
		let tr2;
		let td4;
		let td5;
		let t11_value = /*show*/ ctx[4](/*student*/ ctx[1].initials) + "";
		let t11;
		let t12;
		let tr3;
		let td6;
		let td7;
		let t14_value = /*show*/ ctx[4](/*student*/ ctx[1].gender) + "";
		let t14;
		let t15;
		let tr4;
		let td8;
		let td9;
		let t17_value = /*show*/ ctx[4](/*student*/ ctx[1].dob) + "";
		let t17;
		let t18;
		let tr5;
		let td10;
		let td11;
		let t20_value = /*show*/ ctx[4](/*student*/ ctx[1].year) + "";
		let t20;
		let t21;
		let tr6;
		let td12;
		let td13;
		let t23_value = /*show*/ ctx[4](/*student*/ ctx[1].race) + "";
		let t23;
		let t24;
		let tr7;
		let td14;
		let td15;
		let t26_value = /*show*/ ctx[4](/*student*/ ctx[1].nationality) + "";
		let t26;
		let t27;
		let tr8;
		let td16;
		let td17;
		let t29_value = /*show*/ ctx[4](/*student*/ ctx[1].highest_qualification) + "";
		let t29;
		let t30;
		let div1;
		let h31;
		let t32;
		let table1;
		let tr9;
		let td18;
		let td19;
		let t34_value = /*show*/ ctx[4](/*student*/ ctx[1].email) + "";
		let t34;
		let t35;
		let tr10;
		let td20;
		let td21;
		let t37_value = /*show*/ ctx[4](/*student*/ ctx[1].telephone) + "";
		let t37;
		let t38;
		let tr11;
		let td22;
		let td23;
		let t40_value = /*show*/ ctx[4](/*student*/ ctx[1].cell) + "";
		let t40;
		let t41;
		let div2;
		let h32;
		let t43;
		let table2;
		let tr12;
		let td24;
		let t45;
		let td25;
		let t46_value = /*show*/ ctx[4](/*student*/ ctx[1].street_number) + "";
		let t46;
		let t47;
		let t48_value = /*show*/ ctx[4](/*student*/ ctx[1].street_name) + "";
		let t48;
		let br0;
		let t49;
		let t50_value = /*show*/ ctx[4](/*student*/ ctx[1].town) + "";
		let t50;
		let t51;
		let t52_value = /*show*/ ctx[4](/*student*/ ctx[1].city) + "";
		let t52;
		let br1;
		let t53;
		let t54_value = /*show*/ ctx[4](/*student*/ ctx[1].province) + "";
		let t54;
		let t55;
		let div3;
		let h33;
		let t57;
		let table3;
		let tr13;
		let td26;
		let td27;
		let t59_value = /*show*/ ctx[4](/*student*/ ctx[1].next_of_kin_name) + "";
		let t59;
		let t60;
		let tr14;
		let td28;
		let td29;
		let t62_value = /*show*/ ctx[4](/*student*/ ctx[1].next_of_kin_relation) + "";
		let t62;
		let t63;
		let tr15;
		let td30;
		let td31;
		let t65_value = /*show*/ ctx[4](/*student*/ ctx[1].next_of_kin_contact) + "";
		let t65;
		let t66;
		let div4;
		let h34;
		let t68;
		let table4;
		let tr16;
		let td32;
		let t70;
		let td33;
		let t71_value = /*show*/ ctx[4](/*student*/ ctx[1].mother_first_name) + "";
		let t71;
		let t72;
		let t73_value = /*show*/ ctx[4](/*student*/ ctx[1].mother_surname) + "";
		let t73;
		let br2;
		let t74_value = /*show*/ ctx[4](/*student*/ ctx[1].mother_phone) + "";
		let t74;
		let t75;
		let tr17;
		let td34;
		let t77;
		let td35;
		let t78_value = /*show*/ ctx[4](/*student*/ ctx[1].father_first_name) + "";
		let t78;
		let t79;
		let t80_value = /*show*/ ctx[4](/*student*/ ctx[1].father_surname) + "";
		let t80;
		let br3;
		let t81_value = /*show*/ ctx[4](/*student*/ ctx[1].father_phone) + "";
		let t81;

		return {
			c() {
				div0 = element("div");
				h30 = element("h3");
				h30.textContent = "Student Details";
				t1 = space();
				table0 = element("table");
				tr0 = element("tr");
				td0 = element("td");
				td0.textContent = "Student No";
				td1 = element("td");
				t3 = text(t3_value);
				t4 = space();
				tr1 = element("tr");
				td2 = element("td");
				td2.textContent = "Name";
				td3 = element("td");
				t6 = text(t6_value);
				t7 = space();
				t8 = text(t8_value);
				t9 = space();
				tr2 = element("tr");
				td4 = element("td");
				td4.textContent = "Initials";
				td5 = element("td");
				t11 = text(t11_value);
				t12 = space();
				tr3 = element("tr");
				td6 = element("td");
				td6.textContent = "Gender";
				td7 = element("td");
				t14 = text(t14_value);
				t15 = space();
				tr4 = element("tr");
				td8 = element("td");
				td8.textContent = "DOB";
				td9 = element("td");
				t17 = text(t17_value);
				t18 = space();
				tr5 = element("tr");
				td10 = element("td");
				td10.textContent = "Year";
				td11 = element("td");
				t20 = text(t20_value);
				t21 = space();
				tr6 = element("tr");
				td12 = element("td");
				td12.textContent = "Race";
				td13 = element("td");
				t23 = text(t23_value);
				t24 = space();
				tr7 = element("tr");
				td14 = element("td");
				td14.textContent = "Nationality";
				td15 = element("td");
				t26 = text(t26_value);
				t27 = space();
				tr8 = element("tr");
				td16 = element("td");
				td16.textContent = "Qualification";
				td17 = element("td");
				t29 = text(t29_value);
				t30 = space();
				div1 = element("div");
				h31 = element("h3");
				h31.textContent = "Contact";
				t32 = space();
				table1 = element("table");
				tr9 = element("tr");
				td18 = element("td");
				td18.textContent = "Email";
				td19 = element("td");
				t34 = text(t34_value);
				t35 = space();
				tr10 = element("tr");
				td20 = element("td");
				td20.textContent = "Telephone";
				td21 = element("td");
				t37 = text(t37_value);
				t38 = space();
				tr11 = element("tr");
				td22 = element("td");
				td22.textContent = "Cell";
				td23 = element("td");
				t40 = text(t40_value);
				t41 = space();
				div2 = element("div");
				h32 = element("h3");
				h32.textContent = "Address";
				t43 = space();
				table2 = element("table");
				tr12 = element("tr");
				td24 = element("td");
				td24.textContent = "Address";
				t45 = space();
				td25 = element("td");
				t46 = text(t46_value);
				t47 = space();
				t48 = text(t48_value);
				br0 = element("br");
				t49 = space();
				t50 = text(t50_value);
				t51 = text(", ");
				t52 = text(t52_value);
				br1 = element("br");
				t53 = space();
				t54 = text(t54_value);
				t55 = space();
				div3 = element("div");
				h33 = element("h3");
				h33.textContent = "Next of Kin";
				t57 = space();
				table3 = element("table");
				tr13 = element("tr");
				td26 = element("td");
				td26.textContent = "Name";
				td27 = element("td");
				t59 = text(t59_value);
				t60 = space();
				tr14 = element("tr");
				td28 = element("td");
				td28.textContent = "Relation";
				td29 = element("td");
				t62 = text(t62_value);
				t63 = space();
				tr15 = element("tr");
				td30 = element("td");
				td30.textContent = "Contact";
				td31 = element("td");
				t65 = text(t65_value);
				t66 = space();
				div4 = element("div");
				h34 = element("h3");
				h34.textContent = "Parents";
				t68 = space();
				table4 = element("table");
				tr16 = element("tr");
				td32 = element("td");
				td32.textContent = "Mother";
				t70 = space();
				td33 = element("td");
				t71 = text(t71_value);
				t72 = space();
				t73 = text(t73_value);
				br2 = element("br");
				t74 = text(t74_value);
				t75 = space();
				tr17 = element("tr");
				td34 = element("td");
				td34.textContent = "Father";
				t77 = space();
				td35 = element("td");
				t78 = text(t78_value);
				t79 = space();
				t80 = text(t80_value);
				br3 = element("br");
				t81 = text(t81_value);
				attr(h30, "class", "svelte-wnj3fc");
				attr(td0, "class", "label svelte-wnj3fc");
				attr(td1, "class", "svelte-wnj3fc");
				attr(td2, "class", "label svelte-wnj3fc");
				attr(td3, "class", "svelte-wnj3fc");
				attr(td4, "class", "label svelte-wnj3fc");
				attr(td5, "class", "svelte-wnj3fc");
				attr(td6, "class", "label svelte-wnj3fc");
				attr(td7, "class", "svelte-wnj3fc");
				attr(td8, "class", "label svelte-wnj3fc");
				attr(td9, "class", "svelte-wnj3fc");
				attr(td10, "class", "label svelte-wnj3fc");
				attr(td11, "class", "svelte-wnj3fc");
				attr(td12, "class", "label svelte-wnj3fc");
				attr(td13, "class", "svelte-wnj3fc");
				attr(td14, "class", "label svelte-wnj3fc");
				attr(td15, "class", "svelte-wnj3fc");
				attr(td16, "class", "label svelte-wnj3fc");
				attr(td17, "class", "svelte-wnj3fc");
				attr(table0, "class", "svelte-wnj3fc");
				attr(div0, "class", "table-section svelte-wnj3fc");
				attr(h31, "class", "svelte-wnj3fc");
				attr(td18, "class", "label svelte-wnj3fc");
				attr(td19, "class", "svelte-wnj3fc");
				attr(td20, "class", "label svelte-wnj3fc");
				attr(td21, "class", "svelte-wnj3fc");
				attr(td22, "class", "label svelte-wnj3fc");
				attr(td23, "class", "svelte-wnj3fc");
				attr(table1, "class", "svelte-wnj3fc");
				attr(div1, "class", "table-section svelte-wnj3fc");
				attr(h32, "class", "svelte-wnj3fc");
				attr(td24, "class", "label svelte-wnj3fc");
				attr(td25, "class", "svelte-wnj3fc");
				attr(table2, "class", "svelte-wnj3fc");
				attr(div2, "class", "table-section svelte-wnj3fc");
				attr(h33, "class", "svelte-wnj3fc");
				attr(td26, "class", "label svelte-wnj3fc");
				attr(td27, "class", "svelte-wnj3fc");
				attr(td28, "class", "label svelte-wnj3fc");
				attr(td29, "class", "svelte-wnj3fc");
				attr(td30, "class", "label svelte-wnj3fc");
				attr(td31, "class", "svelte-wnj3fc");
				attr(table3, "class", "svelte-wnj3fc");
				attr(div3, "class", "table-section svelte-wnj3fc");
				attr(h34, "class", "svelte-wnj3fc");
				attr(td32, "class", "label svelte-wnj3fc");
				attr(td33, "class", "svelte-wnj3fc");
				attr(td34, "class", "label svelte-wnj3fc");
				attr(td35, "class", "svelte-wnj3fc");
				attr(table4, "class", "svelte-wnj3fc");
				attr(div4, "class", "table-section svelte-wnj3fc");
			},
			m(target, anchor) {
				insert(target, div0, anchor);
				append(div0, h30);
				append(div0, t1);
				append(div0, table0);
				append(table0, tr0);
				append(tr0, td0);
				append(tr0, td1);
				append(td1, t3);
				append(table0, t4);
				append(table0, tr1);
				append(tr1, td2);
				append(tr1, td3);
				append(td3, t6);
				append(td3, t7);
				append(td3, t8);
				append(table0, t9);
				append(table0, tr2);
				append(tr2, td4);
				append(tr2, td5);
				append(td5, t11);
				append(table0, t12);
				append(table0, tr3);
				append(tr3, td6);
				append(tr3, td7);
				append(td7, t14);
				append(table0, t15);
				append(table0, tr4);
				append(tr4, td8);
				append(tr4, td9);
				append(td9, t17);
				append(table0, t18);
				append(table0, tr5);
				append(tr5, td10);
				append(tr5, td11);
				append(td11, t20);
				append(table0, t21);
				append(table0, tr6);
				append(tr6, td12);
				append(tr6, td13);
				append(td13, t23);
				append(table0, t24);
				append(table0, tr7);
				append(tr7, td14);
				append(tr7, td15);
				append(td15, t26);
				append(table0, t27);
				append(table0, tr8);
				append(tr8, td16);
				append(tr8, td17);
				append(td17, t29);
				insert(target, t30, anchor);
				insert(target, div1, anchor);
				append(div1, h31);
				append(div1, t32);
				append(div1, table1);
				append(table1, tr9);
				append(tr9, td18);
				append(tr9, td19);
				append(td19, t34);
				append(table1, t35);
				append(table1, tr10);
				append(tr10, td20);
				append(tr10, td21);
				append(td21, t37);
				append(table1, t38);
				append(table1, tr11);
				append(tr11, td22);
				append(tr11, td23);
				append(td23, t40);
				insert(target, t41, anchor);
				insert(target, div2, anchor);
				append(div2, h32);
				append(div2, t43);
				append(div2, table2);
				append(table2, tr12);
				append(tr12, td24);
				append(tr12, t45);
				append(tr12, td25);
				append(td25, t46);
				append(td25, t47);
				append(td25, t48);
				append(td25, br0);
				append(td25, t49);
				append(td25, t50);
				append(td25, t51);
				append(td25, t52);
				append(td25, br1);
				append(td25, t53);
				append(td25, t54);
				insert(target, t55, anchor);
				insert(target, div3, anchor);
				append(div3, h33);
				append(div3, t57);
				append(div3, table3);
				append(table3, tr13);
				append(tr13, td26);
				append(tr13, td27);
				append(td27, t59);
				append(table3, t60);
				append(table3, tr14);
				append(tr14, td28);
				append(tr14, td29);
				append(td29, t62);
				append(table3, t63);
				append(table3, tr15);
				append(tr15, td30);
				append(tr15, td31);
				append(td31, t65);
				insert(target, t66, anchor);
				insert(target, div4, anchor);
				append(div4, h34);
				append(div4, t68);
				append(div4, table4);
				append(table4, tr16);
				append(tr16, td32);
				append(tr16, t70);
				append(tr16, td33);
				append(td33, t71);
				append(td33, t72);
				append(td33, t73);
				append(td33, br2);
				append(td33, t74);
				append(table4, t75);
				append(table4, tr17);
				append(tr17, td34);
				append(tr17, t77);
				append(tr17, td35);
				append(td35, t78);
				append(td35, t79);
				append(td35, t80);
				append(td35, br3);
				append(td35, t81);
			},
			p(ctx, dirty) {
				if (dirty & /*student*/ 2 && t3_value !== (t3_value = /*show*/ ctx[4](/*student*/ ctx[1].student_number) + "")) set_data(t3, t3_value);
				if (dirty & /*student*/ 2 && t6_value !== (t6_value = /*show*/ ctx[4](/*student*/ ctx[1].name) + "")) set_data(t6, t6_value);
				if (dirty & /*student*/ 2 && t8_value !== (t8_value = /*show*/ ctx[4](/*student*/ ctx[1].surname) + "")) set_data(t8, t8_value);
				if (dirty & /*student*/ 2 && t11_value !== (t11_value = /*show*/ ctx[4](/*student*/ ctx[1].initials) + "")) set_data(t11, t11_value);
				if (dirty & /*student*/ 2 && t14_value !== (t14_value = /*show*/ ctx[4](/*student*/ ctx[1].gender) + "")) set_data(t14, t14_value);
				if (dirty & /*student*/ 2 && t17_value !== (t17_value = /*show*/ ctx[4](/*student*/ ctx[1].dob) + "")) set_data(t17, t17_value);
				if (dirty & /*student*/ 2 && t20_value !== (t20_value = /*show*/ ctx[4](/*student*/ ctx[1].year) + "")) set_data(t20, t20_value);
				if (dirty & /*student*/ 2 && t23_value !== (t23_value = /*show*/ ctx[4](/*student*/ ctx[1].race) + "")) set_data(t23, t23_value);
				if (dirty & /*student*/ 2 && t26_value !== (t26_value = /*show*/ ctx[4](/*student*/ ctx[1].nationality) + "")) set_data(t26, t26_value);
				if (dirty & /*student*/ 2 && t29_value !== (t29_value = /*show*/ ctx[4](/*student*/ ctx[1].highest_qualification) + "")) set_data(t29, t29_value);
				if (dirty & /*student*/ 2 && t34_value !== (t34_value = /*show*/ ctx[4](/*student*/ ctx[1].email) + "")) set_data(t34, t34_value);
				if (dirty & /*student*/ 2 && t37_value !== (t37_value = /*show*/ ctx[4](/*student*/ ctx[1].telephone) + "")) set_data(t37, t37_value);
				if (dirty & /*student*/ 2 && t40_value !== (t40_value = /*show*/ ctx[4](/*student*/ ctx[1].cell) + "")) set_data(t40, t40_value);
				if (dirty & /*student*/ 2 && t46_value !== (t46_value = /*show*/ ctx[4](/*student*/ ctx[1].street_number) + "")) set_data(t46, t46_value);
				if (dirty & /*student*/ 2 && t48_value !== (t48_value = /*show*/ ctx[4](/*student*/ ctx[1].street_name) + "")) set_data(t48, t48_value);
				if (dirty & /*student*/ 2 && t50_value !== (t50_value = /*show*/ ctx[4](/*student*/ ctx[1].town) + "")) set_data(t50, t50_value);
				if (dirty & /*student*/ 2 && t52_value !== (t52_value = /*show*/ ctx[4](/*student*/ ctx[1].city) + "")) set_data(t52, t52_value);
				if (dirty & /*student*/ 2 && t54_value !== (t54_value = /*show*/ ctx[4](/*student*/ ctx[1].province) + "")) set_data(t54, t54_value);
				if (dirty & /*student*/ 2 && t59_value !== (t59_value = /*show*/ ctx[4](/*student*/ ctx[1].next_of_kin_name) + "")) set_data(t59, t59_value);
				if (dirty & /*student*/ 2 && t62_value !== (t62_value = /*show*/ ctx[4](/*student*/ ctx[1].next_of_kin_relation) + "")) set_data(t62, t62_value);
				if (dirty & /*student*/ 2 && t65_value !== (t65_value = /*show*/ ctx[4](/*student*/ ctx[1].next_of_kin_contact) + "")) set_data(t65, t65_value);
				if (dirty & /*student*/ 2 && t71_value !== (t71_value = /*show*/ ctx[4](/*student*/ ctx[1].mother_first_name) + "")) set_data(t71, t71_value);
				if (dirty & /*student*/ 2 && t73_value !== (t73_value = /*show*/ ctx[4](/*student*/ ctx[1].mother_surname) + "")) set_data(t73, t73_value);
				if (dirty & /*student*/ 2 && t74_value !== (t74_value = /*show*/ ctx[4](/*student*/ ctx[1].mother_phone) + "")) set_data(t74, t74_value);
				if (dirty & /*student*/ 2 && t78_value !== (t78_value = /*show*/ ctx[4](/*student*/ ctx[1].father_first_name) + "")) set_data(t78, t78_value);
				if (dirty & /*student*/ 2 && t80_value !== (t80_value = /*show*/ ctx[4](/*student*/ ctx[1].father_surname) + "")) set_data(t80, t80_value);
				if (dirty & /*student*/ 2 && t81_value !== (t81_value = /*show*/ ctx[4](/*student*/ ctx[1].father_phone) + "")) set_data(t81, t81_value);
			},
			d(detaching) {
				if (detaching) {
					detach(div0);
					detach(t30);
					detach(div1);
					detach(t41);
					detach(div2);
					detach(t55);
					detach(div3);
					detach(t66);
					detach(div4);
				}
			}
		};
	}

	// (81:18) 
	function create_if_block_1$2(ctx) {
		let p;
		let t;

		return {
			c() {
				p = element("p");
				t = text(/*error*/ ctx[3]);
				attr(p, "class", "state-text error svelte-wnj3fc");
			},
			m(target, anchor) {
				insert(target, p, anchor);
				append(p, t);
			},
			p(ctx, dirty) {
				if (dirty & /*error*/ 8) set_data(t, /*error*/ ctx[3]);
			},
			d(detaching) {
				if (detaching) {
					detach(p);
				}
			}
		};
	}

	// (79:2) {#if loading}
	function create_if_block$2(ctx) {
		let p;

		return {
			c() {
				p = element("p");
				p.textContent = "Loading…";
				attr(p, "class", "state-text svelte-wnj3fc");
			},
			m(target, anchor) {
				insert(target, p, anchor);
			},
			p: noop$3,
			d(detaching) {
				if (detaching) {
					detach(p);
				}
			}
		};
	}

	function create_fragment$2(ctx) {
		let div;
		let button;
		let fontawesomeicon;
		let t0;
		let t1;
		let current;
		let mounted;
		let dispose;
		fontawesomeicon = new FontAwesomeIcon({ props: { icon: faArrowLeft } });

		function select_block_type(ctx, dirty) {
			if (/*loading*/ ctx[2]) return create_if_block$2;
			if (/*error*/ ctx[3]) return create_if_block_1$2;
			if (/*student*/ ctx[1]) return create_if_block_2$1;
			return create_else_block$2;
		}

		let current_block_type = select_block_type(ctx);
		let if_block = current_block_type(ctx);

		return {
			c() {
				div = element("div");
				button = element("button");
				create_component(fontawesomeicon.$$.fragment);
				t0 = text("\r\n    Back");
				t1 = space();
				if_block.c();
				attr(button, "class", "back-btn svelte-wnj3fc");
				attr(div, "class", "detail-page svelte-wnj3fc");
			},
			m(target, anchor) {
				insert(target, div, anchor);
				append(div, button);
				mount_component(fontawesomeicon, button, null);
				append(button, t0);
				append(div, t1);
				if_block.m(div, null);
				current = true;

				if (!mounted) {
					dispose = listen(button, "click", /*click_handler*/ ctx[6]);
					mounted = true;
				}
			},
			p(ctx, [dirty]) {
				if (current_block_type === (current_block_type = select_block_type(ctx)) && if_block) {
					if_block.p(ctx, dirty);
				} else {
					if_block.d(1);
					if_block = current_block_type(ctx);

					if (if_block) {
						if_block.c();
						if_block.m(div, null);
					}
				}
			},
			i(local) {
				if (current) return;
				transition_in(fontawesomeicon.$$.fragment, local);
				current = true;
			},
			o(local) {
				transition_out(fontawesomeicon.$$.fragment, local);
				current = false;
			},
			d(detaching) {
				if (detaching) {
					detach(div);
				}

				destroy_component(fontawesomeicon);
				if_block.d();
				mounted = false;
				dispose();
			}
		};
	}

	function instance$2($$self, $$props, $$invalidate) {
		let { studentId } = $$props;
		let { goTo } = $$props;
		let student = null;
		let loading = true;
		let error = "";

		// helper to safely show values
		const show = v => v === null || v === undefined || v === "" ? "—" : v;

		onMount(async () => {
			try {
				console.log("📌 StudentDetail mounted with ID:", studentId);

				if (!studentId) {
					$$invalidate(3, error = "Invalid student ID");
					$$invalidate(2, loading = false);
					return;
				}

				// call the IPC handler
				const result = await window.api.getStudentById(studentId);

				if (!result) {
					$$invalidate(3, error = "Student not found");
				} else {
					// normalize keys (ensure frontend can use camelCase if needed)
					$$invalidate(1, student = {
						...result,
						student_number: result.student_number || "—",
						name: result.name || "—",
						surname: result.surname || "—",
						initials: result.initials || "—",
						gender: result.gender || "—",
						dob: result.dob || "—",
						year: result.year || "—",
						race: result.race || "—",
						nationality: result.nationality || "—",
						highest_qualification: result.highest_qualification || "—",
						email: result.email || "—",
						telephone: result.telephone || "—",
						cell: result.cell || "—",
						street_number: result.street_number || "",
						street_name: result.street_name || "",
						town: result.town || "",
						city: result.city || "",
						province: result.province || "",
						next_of_kin_name: result.next_of_kin_name || "—",
						next_of_kin_relation: result.next_of_kin_relation || "—",
						next_of_kin_contact: result.next_of_kin_contact || "—",
						mother_first_name: result.mother_first_name || "—",
						mother_surname: result.mother_surname || "—",
						mother_phone: result.mother_phone || "—",
						father_first_name: result.father_first_name || "—",
						father_surname: result.father_surname || "—",
						father_phone: result.father_phone || "—"
					});
				}
			} catch(e) {
				console.error("❌ Failed to load student:", e);
				$$invalidate(3, error = "Failed to load student");
			} finally {
				$$invalidate(2, loading = false);
			}
		});

		const click_handler = () => goTo("Students");

		$$self.$$set = $$props => {
			if ('studentId' in $$props) $$invalidate(5, studentId = $$props.studentId);
			if ('goTo' in $$props) $$invalidate(0, goTo = $$props.goTo);
		};

		return [goTo, student, loading, error, show, studentId, click_handler];
	}

	class StudentDetail extends SvelteComponent {
		constructor(options) {
			super();
			init(this, options, instance$2, create_fragment$2, safe_not_equal, { studentId: 5, goTo: 0 });
		}
	}

	/* renderer\pages\students\DeactivatedStudents.svelte generated by Svelte v4.2.20 */

	function get_each_context(ctx, list, i) {
		const child_ctx = ctx.slice();
		child_ctx[8] = list[i];
		return child_ctx;
	}

	// (46:2) {#if message}
	function create_if_block_1$1(ctx) {
		let div;
		let t;

		return {
			c() {
				div = element("div");
				t = text(/*message*/ ctx[2]);
				attr(div, "class", "success-message svelte-s5ewxn");
			},
			m(target, anchor) {
				insert(target, div, anchor);
				append(div, t);
			},
			p(ctx, dirty) {
				if (dirty & /*message*/ 4) set_data(t, /*message*/ ctx[2]);
			},
			d(detaching) {
				if (detaching) {
					detach(div);
				}
			}
		};
	}

	// (92:2) {:else}
	function create_else_block$1(ctx) {
		let div;

		return {
			c() {
				div = element("div");
				div.innerHTML = `<p>No deactivated students.</p>`;
				attr(div, "class", "empty-state svelte-s5ewxn");
			},
			m(target, anchor) {
				insert(target, div, anchor);
			},
			p: noop$3,
			i: noop$3,
			o: noop$3,
			d(detaching) {
				if (detaching) {
					detach(div);
				}
			}
		};
	}

	// (50:2) {#if students.length > 0}
	function create_if_block$1(ctx) {
		let div;
		let table;
		let thead;
		let t9;
		let tbody;
		let current;
		let each_value = ensure_array_like(/*students*/ ctx[1]);
		let each_blocks = [];

		for (let i = 0; i < each_value.length; i += 1) {
			each_blocks[i] = create_each_block(get_each_context(ctx, each_value, i));
		}

		const out = i => transition_out(each_blocks[i], 1, 1, () => {
			each_blocks[i] = null;
		});

		return {
			c() {
				div = element("div");
				table = element("table");
				thead = element("thead");
				thead.innerHTML = `<tr><th class="svelte-s5ewxn">Student Number</th> <th class="svelte-s5ewxn">First Name</th> <th class="svelte-s5ewxn">Surname</th> <th class="svelte-s5ewxn">Email</th> <th class="svelte-s5ewxn">Actions</th></tr>`;
				t9 = space();
				tbody = element("tbody");

				for (let i = 0; i < each_blocks.length; i += 1) {
					each_blocks[i].c();
				}

				attr(table, "class", "student-table svelte-s5ewxn");
				attr(div, "class", "table-wrapper svelte-s5ewxn");
			},
			m(target, anchor) {
				insert(target, div, anchor);
				append(div, table);
				append(table, thead);
				append(table, t9);
				append(table, tbody);

				for (let i = 0; i < each_blocks.length; i += 1) {
					if (each_blocks[i]) {
						each_blocks[i].m(tbody, null);
					}
				}

				current = true;
			},
			p(ctx, dirty) {
				if (dirty & /*handleActivate, students*/ 10) {
					each_value = ensure_array_like(/*students*/ ctx[1]);
					let i;

					for (i = 0; i < each_value.length; i += 1) {
						const child_ctx = get_each_context(ctx, each_value, i);

						if (each_blocks[i]) {
							each_blocks[i].p(child_ctx, dirty);
							transition_in(each_blocks[i], 1);
						} else {
							each_blocks[i] = create_each_block(child_ctx);
							each_blocks[i].c();
							transition_in(each_blocks[i], 1);
							each_blocks[i].m(tbody, null);
						}
					}

					group_outros();

					for (i = each_value.length; i < each_blocks.length; i += 1) {
						out(i);
					}

					check_outros();
				}
			},
			i(local) {
				if (current) return;

				for (let i = 0; i < each_value.length; i += 1) {
					transition_in(each_blocks[i]);
				}

				current = true;
			},
			o(local) {
				each_blocks = each_blocks.filter(Boolean);

				for (let i = 0; i < each_blocks.length; i += 1) {
					transition_out(each_blocks[i]);
				}

				current = false;
			},
			d(detaching) {
				if (detaching) {
					detach(div);
				}

				destroy_each(each_blocks, detaching);
			}
		};
	}

	// (64:10) {#each students as student}
	function create_each_block(ctx) {
		let tr;
		let td0;
		let t0_value = /*student*/ ctx[8].student_number + "";
		let t0;
		let t1;
		let td1;
		let t2_value = /*student*/ ctx[8].first_name + "";
		let t2;
		let t3;
		let td2;
		let t4_value = /*student*/ ctx[8].surname + "";
		let t4;
		let t5;
		let td3;
		let t6_value = (/*student*/ ctx[8].email || "—") + "";
		let t6;
		let t7;
		let td4;
		let button;
		let fontawesomeicon;
		let t8;
		let current;
		let mounted;
		let dispose;
		fontawesomeicon = new FontAwesomeIcon({ props: { icon: faCheck } });

		function click_handler_1() {
			return /*click_handler_1*/ ctx[5](/*student*/ ctx[8]);
		}

		return {
			c() {
				tr = element("tr");
				td0 = element("td");
				t0 = text(t0_value);
				t1 = space();
				td1 = element("td");
				t2 = text(t2_value);
				t3 = space();
				td2 = element("td");
				t4 = text(t4_value);
				t5 = space();
				td3 = element("td");
				t6 = text(t6_value);
				t7 = space();
				td4 = element("td");
				button = element("button");
				create_component(fontawesomeicon.$$.fragment);
				t8 = space();
				attr(td0, "class", "svelte-s5ewxn");
				attr(td1, "class", "svelte-s5ewxn");
				attr(td2, "class", "svelte-s5ewxn");
				attr(td3, "class", "svelte-s5ewxn");
				attr(button, "class", "action-btn activate svelte-s5ewxn");
				attr(button, "title", "Activate");
				attr(td4, "class", "actions-cell svelte-s5ewxn");
			},
			m(target, anchor) {
				insert(target, tr, anchor);
				append(tr, td0);
				append(td0, t0);
				append(tr, t1);
				append(tr, td1);
				append(td1, t2);
				append(tr, t3);
				append(tr, td2);
				append(td2, t4);
				append(tr, t5);
				append(tr, td3);
				append(td3, t6);
				append(tr, t7);
				append(tr, td4);
				append(td4, button);
				mount_component(fontawesomeicon, button, null);
				append(tr, t8);
				current = true;

				if (!mounted) {
					dispose = listen(button, "click", click_handler_1);
					mounted = true;
				}
			},
			p(new_ctx, dirty) {
				ctx = new_ctx;
				if ((!current || dirty & /*students*/ 2) && t0_value !== (t0_value = /*student*/ ctx[8].student_number + "")) set_data(t0, t0_value);
				if ((!current || dirty & /*students*/ 2) && t2_value !== (t2_value = /*student*/ ctx[8].first_name + "")) set_data(t2, t2_value);
				if ((!current || dirty & /*students*/ 2) && t4_value !== (t4_value = /*student*/ ctx[8].surname + "")) set_data(t4, t4_value);
				if ((!current || dirty & /*students*/ 2) && t6_value !== (t6_value = (/*student*/ ctx[8].email || "—") + "")) set_data(t6, t6_value);
			},
			i(local) {
				if (current) return;
				transition_in(fontawesomeicon.$$.fragment, local);
				current = true;
			},
			o(local) {
				transition_out(fontawesomeicon.$$.fragment, local);
				current = false;
			},
			d(detaching) {
				if (detaching) {
					detach(tr);
				}

				destroy_component(fontawesomeicon);
				mounted = false;
				dispose();
			}
		};
	}

	function create_fragment$1(ctx) {
		let div1;
		let div0;
		let h2;
		let t1;
		let button;
		let t3;
		let t4;
		let current_block_type_index;
		let if_block1;
		let current;
		let mounted;
		let dispose;
		let if_block0 = /*message*/ ctx[2] && create_if_block_1$1(ctx);
		const if_block_creators = [create_if_block$1, create_else_block$1];
		const if_blocks = [];

		function select_block_type(ctx, dirty) {
			if (/*students*/ ctx[1].length > 0) return 0;
			return 1;
		}

		current_block_type_index = select_block_type(ctx);
		if_block1 = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);

		return {
			c() {
				div1 = element("div");
				div0 = element("div");
				h2 = element("h2");
				h2.textContent = "Deactivated Students";
				t1 = space();
				button = element("button");
				button.textContent = "Back to Active";
				t3 = space();
				if (if_block0) if_block0.c();
				t4 = space();
				if_block1.c();
				attr(h2, "class", "svelte-s5ewxn");
				attr(button, "class", "btn secondary svelte-s5ewxn");
				attr(div0, "class", "header-row svelte-s5ewxn");
				attr(div1, "class", "student-page svelte-s5ewxn");
			},
			m(target, anchor) {
				insert(target, div1, anchor);
				append(div1, div0);
				append(div0, h2);
				append(div0, t1);
				append(div0, button);
				append(div1, t3);
				if (if_block0) if_block0.m(div1, null);
				append(div1, t4);
				if_blocks[current_block_type_index].m(div1, null);
				current = true;

				if (!mounted) {
					dispose = listen(button, "click", /*click_handler*/ ctx[4]);
					mounted = true;
				}
			},
			p(ctx, [dirty]) {
				if (/*message*/ ctx[2]) {
					if (if_block0) {
						if_block0.p(ctx, dirty);
					} else {
						if_block0 = create_if_block_1$1(ctx);
						if_block0.c();
						if_block0.m(div1, t4);
					}
				} else if (if_block0) {
					if_block0.d(1);
					if_block0 = null;
				}

				let previous_block_index = current_block_type_index;
				current_block_type_index = select_block_type(ctx);

				if (current_block_type_index === previous_block_index) {
					if_blocks[current_block_type_index].p(ctx, dirty);
				} else {
					group_outros();

					transition_out(if_blocks[previous_block_index], 1, 1, () => {
						if_blocks[previous_block_index] = null;
					});

					check_outros();
					if_block1 = if_blocks[current_block_type_index];

					if (!if_block1) {
						if_block1 = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);
						if_block1.c();
					} else {
						if_block1.p(ctx, dirty);
					}

					transition_in(if_block1, 1);
					if_block1.m(div1, null);
				}
			},
			i(local) {
				if (current) return;
				transition_in(if_block1);
				current = true;
			},
			o(local) {
				transition_out(if_block1);
				current = false;
			},
			d(detaching) {
				if (detaching) {
					detach(div1);
				}

				if (if_block0) if_block0.d();
				if_blocks[current_block_type_index].d();
				mounted = false;
				dispose();
			}
		};
	}

	function instance$1($$self, $$props, $$invalidate) {
		let { goTo } = $$props;
		let students = [];
		let message = "";

		async function loadStudents() {
			try {
				$$invalidate(1, students = await window.api.getDeactivatedStudents());
			} catch(err) {
				console.error("Failed to load deactivated students:", err);
			}
		}

		async function handleActivate(student) {
			await window.api.activateStudent(student.id);
			$$invalidate(2, message = "Student has been activated ");

			// remove from table instantly
			$$invalidate(1, students = students.filter(s => s.id !== student.id));

			setTimeout(() => $$invalidate(2, message = ""), 3000);
		}

		onMount(loadStudents);
		const click_handler = () => goTo("Students");
		const click_handler_1 = student => handleActivate(student);

		$$self.$$set = $$props => {
			if ('goTo' in $$props) $$invalidate(0, goTo = $$props.goTo);
		};

		return [goTo, students, message, handleActivate, click_handler, click_handler_1];
	}

	class DeactivatedStudents extends SvelteComponent {
		constructor(options) {
			super();
			init(this, options, instance$1, create_fragment$1, safe_not_equal, { goTo: 0 });
		}
	}

	/* renderer\App.svelte generated by Svelte v4.2.20 */

	function create_else_block(ctx) {
		let layout;
		let current;

		layout = new Layout({
				props: {
					user: /*user*/ ctx[1],
					goTo: /*goTo*/ ctx[6],
					$$slots: { default: [create_default_slot] },
					$$scope: { ctx }
				}
			});

		layout.$on("logout", /*handleLogout*/ ctx[5]);

		return {
			c() {
				create_component(layout.$$.fragment);
			},
			m(target, anchor) {
				mount_component(layout, target, anchor);
				current = true;
			},
			p(ctx, dirty) {
				const layout_changes = {};
				if (dirty & /*user*/ 2) layout_changes.user = /*user*/ ctx[1];

				if (dirty & /*$$scope, user, currentPage, pageProps*/ 142) {
					layout_changes.$$scope = { dirty, ctx };
				}

				layout.$set(layout_changes);
			},
			i(local) {
				if (current) return;
				transition_in(layout.$$.fragment, local);
				current = true;
			},
			o(local) {
				transition_out(layout.$$.fragment, local);
				current = false;
			},
			d(detaching) {
				destroy_component(layout, detaching);
			}
		};
	}

	// (47:0) {#if !loggedIn}
	function create_if_block(ctx) {
		let login;
		let current;
		login = new Login({});
		login.$on("login-success", /*handleLogin*/ ctx[4]);

		return {
			c() {
				create_component(login.$$.fragment);
			},
			m(target, anchor) {
				mount_component(login, target, anchor);
				current = true;
			},
			p: noop$3,
			i(local) {
				if (current) return;
				transition_in(login.$$.fragment, local);
				current = true;
			},
			o(local) {
				transition_out(login.$$.fragment, local);
				current = false;
			},
			d(detaching) {
				destroy_component(login, detaching);
			}
		};
	}

	// (62:46) 
	function create_if_block_6(ctx) {
		let studentdetail;
		let current;

		studentdetail = new StudentDetail({
				props: {
					studentId: /*pageProps*/ ctx[3].id,
					goTo: /*goTo*/ ctx[6]
				}
			});

		return {
			c() {
				create_component(studentdetail.$$.fragment);
			},
			m(target, anchor) {
				mount_component(studentdetail, target, anchor);
				current = true;
			},
			p(ctx, dirty) {
				const studentdetail_changes = {};
				if (dirty & /*pageProps*/ 8) studentdetail_changes.studentId = /*pageProps*/ ctx[3].id;
				studentdetail.$set(studentdetail_changes);
			},
			i(local) {
				if (current) return;
				transition_in(studentdetail.$$.fragment, local);
				current = true;
			},
			o(local) {
				transition_out(studentdetail.$$.fragment, local);
				current = false;
			},
			d(detaching) {
				destroy_component(studentdetail, detaching);
			}
		};
	}

	// (59:44) 
	function create_if_block_5(ctx) {
		let editstudent;
		let current;

		editstudent = new EditStudent({
				props: {
					studentId: /*pageProps*/ ctx[3].id,
					goTo: /*goTo*/ ctx[6]
				}
			});

		return {
			c() {
				create_component(editstudent.$$.fragment);
			},
			m(target, anchor) {
				mount_component(editstudent, target, anchor);
				current = true;
			},
			p(ctx, dirty) {
				const editstudent_changes = {};
				if (dirty & /*pageProps*/ 8) editstudent_changes.studentId = /*pageProps*/ ctx[3].id;
				editstudent.$set(editstudent_changes);
			},
			i(local) {
				if (current) return;
				transition_in(editstudent.$$.fragment, local);
				current = true;
			},
			o(local) {
				transition_out(editstudent.$$.fragment, local);
				current = false;
			},
			d(detaching) {
				destroy_component(editstudent, detaching);
			}
		};
	}

	// (57:43) 
	function create_if_block_4(ctx) {
		let addstudent;
		let current;
		addstudent = new AddStudent({ props: { goTo: /*goTo*/ ctx[6] } });

		return {
			c() {
				create_component(addstudent.$$.fragment);
			},
			m(target, anchor) {
				mount_component(addstudent, target, anchor);
				current = true;
			},
			p: noop$3,
			i(local) {
				if (current) return;
				transition_in(addstudent.$$.fragment, local);
				current = true;
			},
			o(local) {
				transition_out(addstudent.$$.fragment, local);
				current = false;
			},
			d(detaching) {
				destroy_component(addstudent, detaching);
			}
		};
	}

	// (55:52) 
	function create_if_block_3(ctx) {
		let deactivatedstudents;
		let current;
		deactivatedstudents = new DeactivatedStudents({ props: { goTo: /*goTo*/ ctx[6] } });

		return {
			c() {
				create_component(deactivatedstudents.$$.fragment);
			},
			m(target, anchor) {
				mount_component(deactivatedstudents, target, anchor);
				current = true;
			},
			p: noop$3,
			i(local) {
				if (current) return;
				transition_in(deactivatedstudents.$$.fragment, local);
				current = true;
			},
			o(local) {
				transition_out(deactivatedstudents.$$.fragment, local);
				current = false;
			},
			d(detaching) {
				destroy_component(deactivatedstudents, detaching);
			}
		};
	}

	// (53:41) 
	function create_if_block_2(ctx) {
		let students;
		let current;
		students = new Students({ props: { goTo: /*goTo*/ ctx[6] } });

		return {
			c() {
				create_component(students.$$.fragment);
			},
			m(target, anchor) {
				mount_component(students, target, anchor);
				current = true;
			},
			p: noop$3,
			i(local) {
				if (current) return;
				transition_in(students.$$.fragment, local);
				current = true;
			},
			o(local) {
				transition_out(students.$$.fragment, local);
				current = false;
			},
			d(detaching) {
				destroy_component(students, detaching);
			}
		};
	}

	// (51:4) {#if currentPage === "Dashboard"}
	function create_if_block_1(ctx) {
		let dashboard;
		let current;

		dashboard = new Dashboard({
				props: {
					user: /*user*/ ctx[1],
					goTo: /*goTo*/ ctx[6]
				}
			});

		return {
			c() {
				create_component(dashboard.$$.fragment);
			},
			m(target, anchor) {
				mount_component(dashboard, target, anchor);
				current = true;
			},
			p(ctx, dirty) {
				const dashboard_changes = {};
				if (dirty & /*user*/ 2) dashboard_changes.user = /*user*/ ctx[1];
				dashboard.$set(dashboard_changes);
			},
			i(local) {
				if (current) return;
				transition_in(dashboard.$$.fragment, local);
				current = true;
			},
			o(local) {
				transition_out(dashboard.$$.fragment, local);
				current = false;
			},
			d(detaching) {
				destroy_component(dashboard, detaching);
			}
		};
	}

	// (50:2) <Layout {user} {goTo} on:logout={handleLogout}>
	function create_default_slot(ctx) {
		let current_block_type_index;
		let if_block;
		let if_block_anchor;
		let current;

		const if_block_creators = [
			create_if_block_1,
			create_if_block_2,
			create_if_block_3,
			create_if_block_4,
			create_if_block_5,
			create_if_block_6
		];

		const if_blocks = [];

		function select_block_type_1(ctx, dirty) {
			if (/*currentPage*/ ctx[2] === "Dashboard") return 0;
			if (/*currentPage*/ ctx[2] === "Students") return 1;
			if (/*currentPage*/ ctx[2] === "DeactivatedStudents") return 2;
			if (/*currentPage*/ ctx[2] === "AddStudent") return 3;
			if (/*currentPage*/ ctx[2] === "EditStudent") return 4;
			if (/*currentPage*/ ctx[2] === "StudentDetail") return 5;
			return -1;
		}

		if (~(current_block_type_index = select_block_type_1(ctx))) {
			if_block = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);
		}

		return {
			c() {
				if (if_block) if_block.c();
				if_block_anchor = empty();
			},
			m(target, anchor) {
				if (~current_block_type_index) {
					if_blocks[current_block_type_index].m(target, anchor);
				}

				insert(target, if_block_anchor, anchor);
				current = true;
			},
			p(ctx, dirty) {
				let previous_block_index = current_block_type_index;
				current_block_type_index = select_block_type_1(ctx);

				if (current_block_type_index === previous_block_index) {
					if (~current_block_type_index) {
						if_blocks[current_block_type_index].p(ctx, dirty);
					}
				} else {
					if (if_block) {
						group_outros();

						transition_out(if_blocks[previous_block_index], 1, 1, () => {
							if_blocks[previous_block_index] = null;
						});

						check_outros();
					}

					if (~current_block_type_index) {
						if_block = if_blocks[current_block_type_index];

						if (!if_block) {
							if_block = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);
							if_block.c();
						} else {
							if_block.p(ctx, dirty);
						}

						transition_in(if_block, 1);
						if_block.m(if_block_anchor.parentNode, if_block_anchor);
					} else {
						if_block = null;
					}
				}
			},
			i(local) {
				if (current) return;
				transition_in(if_block);
				current = true;
			},
			o(local) {
				transition_out(if_block);
				current = false;
			},
			d(detaching) {
				if (detaching) {
					detach(if_block_anchor);
				}

				if (~current_block_type_index) {
					if_blocks[current_block_type_index].d(detaching);
				}
			}
		};
	}

	function create_fragment(ctx) {
		let current_block_type_index;
		let if_block;
		let if_block_anchor;
		let current;
		const if_block_creators = [create_if_block, create_else_block];
		const if_blocks = [];

		function select_block_type(ctx, dirty) {
			if (!/*loggedIn*/ ctx[0]) return 0;
			return 1;
		}

		current_block_type_index = select_block_type(ctx);
		if_block = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);

		return {
			c() {
				if_block.c();
				if_block_anchor = empty();
			},
			m(target, anchor) {
				if_blocks[current_block_type_index].m(target, anchor);
				insert(target, if_block_anchor, anchor);
				current = true;
			},
			p(ctx, [dirty]) {
				let previous_block_index = current_block_type_index;
				current_block_type_index = select_block_type(ctx);

				if (current_block_type_index === previous_block_index) {
					if_blocks[current_block_type_index].p(ctx, dirty);
				} else {
					group_outros();

					transition_out(if_blocks[previous_block_index], 1, 1, () => {
						if_blocks[previous_block_index] = null;
					});

					check_outros();
					if_block = if_blocks[current_block_type_index];

					if (!if_block) {
						if_block = if_blocks[current_block_type_index] = if_block_creators[current_block_type_index](ctx);
						if_block.c();
					} else {
						if_block.p(ctx, dirty);
					}

					transition_in(if_block, 1);
					if_block.m(if_block_anchor.parentNode, if_block_anchor);
				}
			},
			i(local) {
				if (current) return;
				transition_in(if_block);
				current = true;
			},
			o(local) {
				transition_out(if_block);
				current = false;
			},
			d(detaching) {
				if (detaching) {
					detach(if_block_anchor);
				}

				if_blocks[current_block_type_index].d(detaching);
			}
		};
	}

	function instance($$self, $$props, $$invalidate) {
		let loggedIn = false;
		let user = null;
		let currentPage = null;
		let pageProps = {};

		onMount(async () => {
			const session = await window.api.getSession();

			if (session) {
				$$invalidate(0, loggedIn = true);
				$$invalidate(1, user = session);
				$$invalidate(2, currentPage = "Dashboard");
			}
		});

		function handleLogin(e) {
			$$invalidate(0, loggedIn = true);
			$$invalidate(1, user = e.detail);
			$$invalidate(2, currentPage = "Dashboard");
		}

		async function handleLogout() {
			$$invalidate(0, loggedIn = false);
			$$invalidate(1, user = null);
			$$invalidate(2, currentPage = null);
			await window.api.logout();
		}

		function goTo(page, props = {}) {
			$$invalidate(2, currentPage = page);
			$$invalidate(3, pageProps = props);
		}

		return [loggedIn, user, currentPage, pageProps, handleLogin, handleLogout, goTo];
	}

	class App extends SvelteComponent {
		constructor(options) {
			super();
			init(this, options, instance, create_fragment, safe_not_equal, {});
		}
	}

	const app = new App({
	  target: document.body
	});

	return app;

})();
//# sourceMappingURL=bundle.js.map
