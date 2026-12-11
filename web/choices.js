(function () {
  'use strict';

  function install(translate, getHistory) {
    var root = document.getElementById('choice-root');
    var controls = new WeakMap(), serial = 0, active = null;

    function element(tag, className, text) {
      var node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    }

    var sheet = element('section'), header = element('div', 'choice-header');
    var title = element('h2'), dismiss = element('button', 'choice-dismiss');
    var units = element('div', 'choice-units'), list = element('div', 'choice-list');
    sheet.id = 'choice-sheet'; sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-labelledby', 'choice-title');
    title.id = 'choice-title'; dismiss.type = 'button'; units.id = 'choice-count-label';
    list.id = 'choice-list'; list.tabIndex = 0;
    list.setAttribute('role', 'listbox'); list.setAttribute('aria-labelledby', title.id);
    header.append(title, dismiss); sheet.append(header, units, list);

    function labelText(node) {
      // An implicit label often also contains the select, its options and a visible value.
      var copy = node.cloneNode(true);
      copy.querySelectorAll('select,button,input,textarea,.choice-control,[aria-hidden="true"]').forEach(function (item) { item.remove(); });
      return copy.textContent.replace(/\s+/g, ' ').trim();
    }

    function fieldName(select) {
      var ids = (select.getAttribute('aria-labelledby') || '').trim().split(/\s+/);
      var named = ids.map(function (id) { var node = id && document.getElementById(id); return node ? labelText(node) : ''; }).filter(Boolean).join(' ');
      if (named || select.getAttribute('aria-label')) return named || select.getAttribute('aria-label');
      var labels = Array.from(select.labels || [], labelText).filter(Boolean);
      return Array.from(new Set(labels)).join(' ') || select.title || translate('select');
    }

    function fullName(select) {
      var current = select.options[select.selectedIndex];
      return [fieldName(select), current && current.textContent.trim()].filter(Boolean).join(', ');
    }

    function sync(control) {
      var select = control.select, trigger = control.trigger;
      trigger.id = select.id ? select.id + '-trigger' : control.key;
      trigger.disabled = select.matches(':disabled');
      trigger.setAttribute('aria-label', fullName(select));
      if (select.hasAttribute('aria-describedby')) trigger.setAttribute('aria-describedby', select.getAttribute('aria-describedby'));
      else trigger.removeAttribute('aria-describedby');
      control.wrap.hidden = select.hidden;
      control.wrap.classList.toggle('choice-caption', !!select.dataset.choiceCaption);
    }

    function enhance(select) {
      if (!select || select.multiple || !select.parentElement) return null;
      var control = controls.get(select);
      if (control && select.parentElement === control.wrap) return control;
      var wrap = element('span', 'choice-control'), trigger = element('button', 'choice-trigger');
      trigger.type = 'button'; trigger.setAttribute('aria-haspopup', 'dialog'); trigger.setAttribute('aria-expanded', 'false');
      trigger.tabIndex = select.tabIndex;
      control = {select: select, wrap: wrap, trigger: trigger, key: 'choice-field-' + (++serial),
        tab: select.getAttribute('tabindex'), aria: select.getAttribute('aria-hidden')};
      controls.set(select, control);
      select.parentNode.insertBefore(wrap, select); wrap.append(select, trigger);
      // The native control still paints its current value, including ordinary .value assignments.
      // Only the real button receives pointer, keyboard and accessibility activation.
      select.tabIndex = -1; select.setAttribute('aria-hidden', 'true');
      sync(control); return control;
    }

    function restoreAttribute(node, name, value) {
      if (value === null) node.removeAttribute(name); else node.setAttribute(name, value);
    }

    function discover(node) {
      if (node.nodeType !== 1 || root.contains(node)) return;
      if (node.tagName === 'SELECT') enhance(node);
      else node.querySelectorAll('select:not([multiple])').forEach(enhance);
    }

    function fromTarget(target) {
      if (!target || !target.closest) return null;
      if (target.tagName === 'SELECT') return enhance(target);
      var trigger = target.closest('.choice-trigger');
      if (trigger) return controls.get(trigger.previousElementSibling);
      if (target.closest('a,button,input,textarea,summary')) return null;
      var label = target.closest('label'), select = label && label.control;
      return select && select.tagName === 'SELECT' ? enhance(select) : null;
    }

    function available(control) {
      return control && control.select.isConnected && !control.select.matches(':disabled') && !control.select.closest('[hidden]');
    }

    function locate(control) {
      var select = control.select, area = control.wrap.parentElement.closest('[id]') || document.body;
      return {id: select.id, area: area.id, index: Array.from(area.querySelectorAll('select')).indexOf(select), name: fieldName(select)};
    }

    function replacement(anchor) {
      var select = anchor.id && document.getElementById(anchor.id);
      if (!select && !anchor.id) {
        var area = document.getElementById(anchor.area) || document.body;
        select = area.querySelectorAll('select')[anchor.index];
        if (select && fieldName(select) !== anchor.name) return null;
      }
      return select && select.tagName === 'SELECT' ? enhance(select) : null;
    }

    function enabled(option) {
      return !option.disabled && !(option.parentElement.tagName === 'OPTGROUP' && option.parentElement.disabled);
    }

    function isolate() {
      return Array.from(document.querySelectorAll('.shell,#modal-root,#messages,#skip')).map(function (node) {
        var saved = {node: node, hidden: node.getAttribute('aria-hidden'), inert: node.hasAttribute('inert')};
        node.setAttribute('inert', ''); node.setAttribute('aria-hidden', 'true');
        return saved;
      });
    }

    function mark(index) {
      if (!active) return;
      var previous = list.children[active.index];
      if (previous) previous.classList.remove('is-current');
      active.index = index;
      var row = list.children[index];
      if (!row) { list.removeAttribute('aria-activedescendant'); return; }
      row.classList.add('is-current'); list.setAttribute('aria-activedescendant', row.id);
      var top = row.offsetTop, end = top + row.offsetHeight;
      if (top < list.scrollTop) list.scrollTop = top;
      else if (end > list.scrollTop + list.clientHeight) list.scrollTop = end - list.clientHeight;
    }

    function drawOptions(preferred) {
      var select = active.control.select, options = Array.from(select.options);
      title.textContent = fieldName(select); dismiss.setAttribute('aria-label', translate('close'));
      units.hidden = select.id !== 'report-kind' || !options.some(function (option) { return option.hasAttribute('data-count'); });
      units.textContent = units.hidden ? '' : translate('shots');
      if (units.hidden) list.removeAttribute('aria-describedby'); else list.setAttribute('aria-describedby', units.id);
      var rows = document.createDocumentFragment();
      options.forEach(function (option, index) {
        var row = element('div', 'choice-option'), data = option.dataset;
        var label = data.label === undefined ? option.textContent : data.label;
        var flag = element('span', 'choice-mark'); flag.setAttribute('aria-hidden', 'true');
        row.id = 'choice-item-' + index; row.dataset.value = option.value; row.dataset.index = String(index);
        row.setAttribute('role', 'option'); row.setAttribute('aria-selected', String(index === select.selectedIndex));
        row.setAttribute('aria-disabled', String(!enabled(option)));
        row.setAttribute('aria-label', option.textContent.trim() || label);
        row.classList.toggle('choice-subtype', data.subtype !== undefined && data.subtype !== 'false');
        row.append(flag, element('span', 'choice-name', label));
        if (data.count !== undefined) row.appendChild(element('span', 'choice-count', data.count));
        rows.appendChild(row);
      });
      list.textContent = ''; list.appendChild(rows);
      var index = options[preferred] && enabled(options[preferred]) ? preferred : select.selectedIndex;
      if (!options[index] || !enabled(options[index])) index = options.findIndex(enabled);
      mark(index);
    }

    function open(control, restored) {
      if (active || !available(control)) return;
      var hist = getHistory(), token = null;
      sync(control);
      if (hist) {
        try {
          token = control.trigger.id;
          if (!restored) {
            var next = Object.assign({}, hist.state, {tennisChoice: token});
            if (hist.state && hist.state.tennisChoice) hist.replaceState(next, '');
            else hist.pushState(next, '');
          }
        } catch (_) { token = null; }
      }
      active = {control: control, anchor: locate(control), token: token, index: -1, url: location.href, isolation: [], pending: null, typed: '', typedAt: 0};
      root.appendChild(sheet); root.hidden = false; document.body.classList.add('choice-open');
      control.trigger.setAttribute('aria-expanded', 'true'); control.trigger.setAttribute('aria-controls', sheet.id);
      drawOptions(control.select.selectedIndex);
      list.focus({preventScroll: true}); active.isolation = isolate();
    }

    function finish(restoreFocus, after) {
      if (!active) return;
      var state = active, control = state.control;
      active = null;
      state.isolation.forEach(function (saved) {
        if (!saved.inert) saved.node.removeAttribute('inert');
        restoreAttribute(saved.node, 'aria-hidden', saved.hidden);
      });
      control.trigger.setAttribute('aria-expanded', 'false'); control.trigger.removeAttribute('aria-controls');
      root.hidden = true; sheet.remove(); document.body.classList.remove('choice-open');
      if (restoreFocus && available(control)) control.trigger.focus({preventScroll: true});
      if (after) after(control);
      if (restoreFocus && !active && !control.select.isConnected && document.activeElement === document.body && location.href === state.url) {
        var next = replacement(state.anchor);
        if (available(next)) next.trigger.focus({preventScroll: true});
      }
    }

    function close(after) {
      if (!active) return false;
      if (active.pending) return true;
      var hist = getHistory();
      if (active.token && hist && hist.state && hist.state.tennisChoice === active.token) {
        // Finish on the underlying history entry before a change listener can replace its URL.
        active.pending = {after: after};
        try { hist.back(); return true; } catch (_) { active.pending = null; }
      }
      finish(true, after); return true;
    }

    function pop(state) {
      var token = state && state.tennisChoice;
      if (active && active.token !== token) {
        var same = active.url === location.href;
        finish(same, same && active.pending && active.pending.after);
      } else if (!active && token) {
        var trigger = document.getElementById(token), control = fromTarget(trigger);
        if (available(control) && trigger.getClientRects().length) open(control, true);
        else {
          var clean = Object.assign({}, state); delete clean.tennisChoice;
          var hist = getHistory(); if (hist) hist.replaceState(clean, '');
        }
      }
    }

    function choose(index) {
      var option = active.control.select.options[index];
      if (!option || !enabled(option)) return;
      var value = option.value;
      close(function (control) {
        var select = control.select, target = select.options[index];
        if (!available(control) || !target || target.value !== value || !enabled(target) || select.selectedIndex === index) return;
        select.selectedIndex = index; sync(control);
        select.dispatchEvent(new Event('input', {bubbles: true}));
        select.dispatchEvent(new Event('change', {bubbles: true}));
      });
    }

    function navigate(event) {
      if (event.key === 'Escape') { close(); return true; }
      if (event.key === 'Tab') {
        (document.activeElement === list ? dismiss : list).focus({preventScroll: true}); return true;
      }
      if (event.target !== list) return false;
      if (event.key === 'Enter' || event.key === ' ') { choose(active.index); return true; }
      var options = Array.from(active.control.select.options), index = active.index;
      var direction = event.key === 'ArrowDown' || event.key === 'Home' ? 1 : -1;
      if (['ArrowDown', 'ArrowUp', 'Home', 'End'].indexOf(event.key) >= 0) {
        if (event.key === 'Home') index = -1;
        if (event.key === 'End') index = options.length;
        for (index += direction; index >= 0 && index < options.length; index += direction) {
          if (enabled(options[index])) { mark(index); break; }
        }
        return true;
      }
      if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return false;
      var now = Date.now(), key = event.key.toLocaleLowerCase();
      active.typed = now - active.typedAt < 650 && active.typed !== key ? active.typed + key : key;
      active.typedAt = now;
      for (var step = 1; step <= options.length; step++) {
        var next = (index + step) % options.length, option = options[next];
        if (enabled(option) && (option.dataset.label || option.textContent).trim().toLocaleLowerCase().startsWith(active.typed)) { mark(next); break; }
      }
      return true;
    }

    var observer = new MutationObserver(function (records) {
      var changed = new Set();
      records.forEach(function (record) {
        var node = record.target.nodeType === 1 ? record.target : record.target.parentElement;
        if (!node || root.contains(node)) return;
        if (record.type === 'childList') record.addedNodes.forEach(discover);
        var select = node.closest('select');
        if (select) changed.add(select);
        if (node.tagName === 'FIELDSET' && record.attributeName === 'disabled') node.querySelectorAll('select').forEach(function (item) { changed.add(item); });
      });
      changed.forEach(function (select) {
        var control = controls.get(select);
        if (select.multiple && control) {
          if (active && active.control === control) close();
          control.wrap.replaceWith(select); controls.delete(select);
          restoreAttribute(select, 'tabindex', control.tab); restoreAttribute(select, 'aria-hidden', control.aria);
          return;
        }
        if (!select.isConnected) return;
        control = enhance(select); if (!control) return;
        sync(control);
        if (active && control === active.control && available(control)) drawOptions(active.index);
      });
      if (active && !active.control.select.isConnected && location.href === active.url) {
        var next = replacement(active.anchor);
        if (available(next)) {
          active.control = next; next.trigger.setAttribute('aria-expanded', 'true'); next.trigger.setAttribute('aria-controls', sheet.id);
          drawOptions(next.select.selectedIndex);
        }
      }
      if (active && !available(active.control)) close();
    });
    observer.observe(document.body, {subtree: true, childList: true, characterData: true, attributes: true,
      attributeFilter: ['disabled', 'hidden', 'multiple', 'id', 'selected', 'aria-label', 'aria-labelledby', 'aria-describedby', 'data-choice-caption', 'data-label', 'data-count', 'data-subtype']});
    discover(document.body);

    // A wrapping or external label can otherwise ask Android to open its native picker directly.
    document.addEventListener('mousedown', function (event) {
      var control = fromTarget(event.target);
      if (control && event.target !== control.trigger && event.button === 0) event.preventDefault();
    }, true);
    document.addEventListener('click', function (event) {
      var control = fromTarget(event.target);
      if (!control || event.button > 0) return;
      event.preventDefault(); open(control);
    }, true);
    document.addEventListener('focusin', function (event) {
      if (active) {
        if (!sheet.contains(event.target)) list.focus({preventScroll: true});
        return;
      }
      var control = fromTarget(event.target);
      if (control) {
        sync(control);
        if (event.target === control.select && available(control)) control.trigger.focus({preventScroll: true});
      }
    });
    document.addEventListener('keydown', function (event) {
      if (active) {
        if (navigate(event)) { event.preventDefault(); event.stopImmediatePropagation(); }
        return;
      }
      var control = fromTarget(event.target);
      if (control && ['Enter', ' ', 'ArrowDown', 'ArrowUp', 'F4'].indexOf(event.key) >= 0) {
        event.preventDefault(); event.stopImmediatePropagation(); open(control);
      }
    }, true);
    document.addEventListener('change', function (event) {
      var control = controls.get(event.target);
      if (control) { sync(control); if (active && active.control === control) drawOptions(control.select.selectedIndex); }
    }, true);
    root.addEventListener('click', function (event) {
      if (event.target === root || event.target.closest('.choice-dismiss')) { close(); return; }
      var row = event.target.closest('.choice-option'); if (active && row) choose(Number(row.dataset.index));
    });
    return {isOpen: function () { return !!active; }, close: close, pop: pop,
      leave: function () { finish(false); }, prepare: discover};
  }
  window.TennisTraceChoices = {install: install};
})();
