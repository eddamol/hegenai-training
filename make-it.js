// Live prompts and checklists for the Make it blocks of every module. A live prompt is
// built from the values saved by the module's form (form.js). By default it is Module 1's
// policy and declaration guide prompt (buildLines below); other modules give a template
// in their texts entry (kind: "live-prompt") and never use Module 1's builder.
// Checklist ticks are saved next to the form's values. Copy and download buttons
// elsewhere on the page are handled here too (data-copy-target, data-download-target).
// Exposes window.HEGenAIMakeIt:
//   renderPrompt(slot, moduleId, scope)   fills slot with the prompt box and its copy button
//   setupChecklists(container, moduleId)  adds tick boxes to each <ol data-checklist>
// Everything is set as text, never as HTML, and nothing leaves the browser.
(function () {
    var COPIED = 'Copied.';
    var NOT_COPIED = 'Could not copy. Select the text and copy it yourself.';
    var LEVELS_FROM = 'The five levels';
    var LEVEL_1_PARTS = [
        '3) "GenAI is not allowed in any part of this assignment. It is done under supervision on [date]. Students who use assistive technology contact [name] by [date]."'
    ];

    function create(tag, className, text) {
        var element = document.createElement(tag);
        if (className) element.className = className;
        if (text) element.textContent = text;
        return element;
    }

    function tidy(text) {
        return (text || '').replace(/\s+/g, ' ').trim();
    }

    // The name goes after "GenAI in " and needs a "the" unless it has an article already.
    function inTitle(name) {
        var words = name.split(' ');
        var first = words[0];
        // Lower-case an ordinary first word, but leave acronyms and names such as "iPad" alone.
        if (/^[A-Z][a-z]*$/.test(first)) words[0] = first.charAt(0).toLowerCase() + first.slice(1);
        var text = words.join(' ');
        return /^(the|a|an)\s/i.test(name) ? text : 'the ' + text;
    }

    // One line is a list of { text, filled }. Filled parts are underlined, as in See it.
    function lineOf() {
        return Array.prototype.map.call(arguments, function (part) {
            return typeof part === 'string' ? { text: part, filled: false } : part;
        });
    }

    function value(text, placeholder) {
        return text ? { text: text, filled: true } : placeholder;
    }

    // Returns { lines, missing }. Empty fields show as their [placeholder].
    function buildLines(values, levels) {
        var name = tidy(values.name).replace(/[.\s]+$/, '');
        var description = tidy(values.description);
        var outcomes = tidy(values.outcomes);
        var rules = tidy(values.rules);
        var declare = tidy(values.declare);
        var level = levels.filter(function (item) {
            return item.value === values.level;
        })[0];

        var levelName = level ? level.label.replace(/^Level \d,\s*/, '') : '';
        var levelNumber = level ? level.value : '';
        var levelText = level ? 'Level ' + levelNumber + ', ' + levelName : '';
        var sentence = level ? level.sentence.replace(/^[“"]\s*/, '').replace(/\s*[”"]$/, '') : '';

        var missing = !name || !description || !outcomes || !declare || !level;
        var lines = [];

        lines.push(lineOf('Write a one-page guide for students on GenAI use in one written assignment. Use plain language.'));
        lines.push(lineOf('Assignment: ', value(name, '[assignment name]'), '. ', value(description, '[description]')));
        lines.push(lineOf('Learning outcomes: ', value(outcomes, '[learning outcomes]')));
        lines.push(lineOf('Where students declare their use: ', value(declare, '[where students declare]')));
        lines.push(lineOf('Rules to stay within: ', rules ? { text: rules, filled: true } : 'none given'));
        lines.push(lineOf('Level: ', value(levelText, '[level]')));
        lines.push(lineOf(rules
            ? 'Stay within the rules given above. Do not add, assume or look up any other rules. If the level conflicts with a rule, say so instead of resolving it.'
            : 'No rules are given. Do not invent or look up any.'));
        lines.push(lineOf('Use exactly these parts:'));
        lines.push(lineOf('1) Title: "GenAI in ',
            name ? { text: inTitle(name), filled: true } : 'the [assignment name]',
            ': ', value(levelText, '[level]'), '".'));
        lines.push(lineOf('2) This sentence, word for word, in quotation marks: "', value(sentence, '[level]'), '"'));

        if (levelNumber === '1') {
            LEVEL_1_PARTS.forEach(function (part) {
                lines.push(lineOf(part));
            });
        } else {
            lines.push(lineOf('3) "GenAI for…": up to five concrete uses that fit this level and this assignment.'));
            lines.push(lineOf('4) "GenAI is not for…": up to five items. For each learning outcome, one item that stops GenAI from doing what the outcome asks students to show. Also: citing GenAI as a source (cite the original sources instead), and pasting in other people\'s work or confidential, personal or copyrighted material.'));
            lines.push(lineOf('5) "Declare your use": in the place given above, students state the GenAI tool, what they used it for, their prompts or a link to the chat, which part of the work, and the date or date range. If they used no GenAI, they say so. Using GenAI beyond this guide, or without declaring it, may count as misconduct under the institution\'s rules.'));
        }
        lines.push(lineOf(rules
            ? '6) Last line: "Level text from The AI Assessment Scale by Perkins, Furze, Roe & MacVaugh (2024), CC BY-NC-SA 4.0."'
            : '6) Last two lines: "[Check against your institution\'s GenAI rules before handing this out.]" and then "Level text from The AI Assessment Scale by Perkins, Furze, Roe & MacVaugh (2024), CC BY-NC-SA 4.0."'));
        if (levelNumber !== '1') {
            lines.push(lineOf('Every item must name a concrete use in the terms of this assignment, and a student must be able to read it only one way.'));
        }
        lines.push(lineOf('Do not make the text longer than what fits comfortably on a single A4 page.'));
        return { lines: lines, missing: missing };
    }

    // A module may give its live prompt as a template instead of using Module 1's
    // prompt: { kind: "live-prompt", template: [ "Assignment: {{name|[assignment name]}}", ... ] }.
    // It may also set label (read by screen readers) and copyLabel (the button's text),
    // for example "Agent instructions" and "Copy instructions"; a module can show several.
    // optionalKeys: ["link"] lists keys that may stay empty without the "details are missing" notice.
    // download: { label: "Download SKILL.md", filename: "SKILL.md" } adds a button that saves the text as a file.
    // {{key|[placeholder]}} is replaced by the form value saved under key, or by the
    // placeholder while it is empty. A value typed on several lines (such as a list of
    // criteria) becomes several prompt lines. Returns { lines, missing }.
    function buildFromTemplate(values, template, optional) {
        var missing = false;
        var lines = [];
        template.forEach(function (source) {
            var parts = [];
            var pattern = /\{\{\s*([\w-]+)\s*(?:\|([^}]*))?\}\}/g;
            var last = 0;
            var match;
            while ((match = pattern.exec(source)) !== null) {
                if (match.index > last) parts.push({ text: source.slice(last, match.index), filled: false });
                var raw = (values[match[1]] || '').split('\n').map(function (line) {
                    return line.replace(/\s+/g, ' ').trim();
                }).filter(Boolean).join('\n');
                if (raw) {
                    parts.push({ text: raw, filled: true });
                } else {
                    if (!optional || optional.indexOf(match[1]) === -1) missing = true;
                    parts.push({ text: match[2] || '[' + match[1] + ']', filled: false });
                }
                last = pattern.lastIndex;
            }
            if (last < source.length) parts.push({ text: source.slice(last), filled: false });

            // Split parts on line breaks into separate prompt lines.
            var line = [];
            parts.forEach(function (part) {
                part.text.split('\n').forEach(function (piece, index) {
                    if (index > 0) {
                        lines.push(line);
                        line = [];
                    }
                    if (piece) line.push({ text: piece, filled: part.filled });
                });
            });
            lines.push(line);
        });
        return { lines: lines, missing: missing };
    }

    function plainText(lines) {
        return lines.map(function (line) {
            return line.map(function (part) {
                return part.text;
            }).join('');
        }).join('\n');
    }

    // Saves text as a file in the browser, with a final newline. Returns the file name.
    function saveTextFile(text, filename) {
        var blob = new Blob([text + '\n'], { type: 'text/markdown;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var link = create('a');
        link.href = url;
        link.download = filename || 'file.md';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        return link.download;
    }

    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text);
        }
        return new Promise(function (resolve, reject) {
            var helper = create('textarea');
            helper.value = text;
            helper.setAttribute('readonly', '');
            helper.style.position = 'fixed';
            helper.style.opacity = '0';
            document.body.appendChild(helper);
            helper.select();
            var done = false;
            try {
                done = document.execCommand('copy');
            } catch (error) {
                done = false;
            }
            document.body.removeChild(helper);
            if (done) resolve();
            else reject(new Error('copy failed'));
        });
    }

    function renderPrompt(slot, moduleId, scope, spec) {
        var forms = window.HEGenAIForm;
        if (!forms) return;

        // spec.missingIn: [{ label, block }] names where the missing details are filled in.
        // Without it, the notice points to Try it.
        var places = spec.missingIn || [{ label: 'Try it', block: 'try' }];
        var notice = create('p', 'prompt-notice');
        notice.appendChild(document.createTextNode('Some details are missing. Fill them in under '));
        places.forEach(function (place, index) {
            if (index) notice.appendChild(document.createTextNode(index === places.length - 1 ? ' and ' : ', '));
            var noticeLink = create('a', '', place.label);
            noticeLink.href = '#block-' + place.block;
            var strong = create('strong');
            strong.appendChild(noticeLink);
            notice.appendChild(strong);
        });
        notice.appendChild(document.createTextNode('.'));

        var box = create('div', 'text-box prompt-box');
        box.setAttribute('role', 'group');
        box.setAttribute('aria-label', (spec && spec.label) || 'Your prompt');
        // showLabel: true shows the label above the box, as on draft boxes.
        if (spec && spec.label && spec.showLabel) {
            var label = create('p', 'draft-label', spec.label);
            label.id = 'live-' + moduleId + '-' + (spec.id || 'prompt') + '-label';
            box.removeAttribute('aria-label');
            box.setAttribute('aria-labelledby', label.id);
            box.appendChild(label);
        }
        var body = create('div', 'text-box-body');
        box.appendChild(body);
        // showLines: lines after this stay hidden until the toggle under the box is pressed.
        var showLines = spec && typeof spec.showLines === 'number' ? spec.showLines : null;
        var moreLabel = (spec && spec.moreLabel) || 'Show all';
        var expanded = false;
        var toggle = null;
        if (showLines !== null) {
            toggle = create('button', 'text-box-toggle', moreLabel);
            toggle.type = 'button';
            toggle.setAttribute('aria-expanded', 'false');
            toggle.addEventListener('click', function () {
                expanded = !expanded;
                update();
            });
            box.appendChild(toggle);
        }

        var copyButton = create('button', 'pill-button pill-button-secondary', (spec && spec.copyLabel) || 'Copy prompt');
        copyButton.type = 'button';
        var status = create('span', 'copy-status');
        status.setAttribute('role', 'status');
        var actions = create('div', 'prompt-actions');
        actions.appendChild(copyButton);
        var downloadButton = null;
        if (spec && spec.download) {
            downloadButton = create('button', 'pill-button pill-button-secondary', spec.download.label || 'Download file');
            downloadButton.type = 'button';
            actions.appendChild(downloadButton);
        }
        actions.appendChild(status);

        slot.appendChild(notice);
        slot.appendChild(box);
        slot.appendChild(actions);

        var current = '';
        function update() {
            var built;
            if (spec && spec.template) {
                built = buildFromTemplate(forms.get(moduleId), spec.template, spec.optionalKeys);
            } else {
                var found = forms.readLevels(scope, LEVELS_FROM);
                built = buildLines(forms.get(moduleId), found ? found.levels : []);
            }
            current = plainText(built.lines);
            notice.hidden = !built.missing;
            body.textContent = '';
            var folds = showLines !== null && built.lines.length > showLines;
            var shown = folds && !expanded ? built.lines.slice(0, showLines) : built.lines;
            shown.forEach(function (line) {
                var paragraph = create('p', 'prompt-line');
                line.forEach(function (part) {
                    if (part.filled) paragraph.appendChild(create('mark', 'prompt-value', part.text));
                    else paragraph.appendChild(document.createTextNode(part.text));
                });
                body.appendChild(paragraph);
            });
            if (toggle) {
                toggle.hidden = !folds;
                body.classList.toggle('is-collapsed', folds && !expanded);
                toggle.setAttribute('aria-expanded', String(expanded));
                toggle.textContent = expanded ? 'Show less' : moreLabel;
            }
        }

        copyButton.addEventListener('click', function () {
            copyText(current).then(function () {
                status.textContent = COPIED;
            }, function () {
                status.textContent = NOT_COPIED;
            });
        });

        if (downloadButton) {
            downloadButton.addEventListener('click', function () {
                try {
                    var filename = saveTextFile(current, spec.download.filename);
                    status.textContent = 'Downloaded ' + filename + '.';
                } catch (error) {
                    status.textContent = NOT_COPIED;
                }
            });
        }

        document.addEventListener('hegenai:form-change', function (event) {
            if (event.detail.moduleId === moduleId) update();
        });
        window.addEventListener('storage', function (event) {
            if (event.key === 'hegenai:form:' + moduleId + ':v1') update();
        });
        update();
    }

    // Each <li> in an <ol data-checklist> gets a tick box. A tick is saved as "check<n>"
    // in the form's values, so the form's Clear removes it too.
    function setupChecklists(container, moduleId) {
        var forms = window.HEGenAIForm;
        var lists = container.querySelectorAll('ol[data-checklist]');
        Array.prototype.forEach.call(lists, function (list) {
            var boxes = [];
            // data-checklist="name" keeps a second list's ticks apart; an empty value keeps the old keys.
            var prefix = list.getAttribute('data-checklist');
            Array.prototype.forEach.call(list.children, function (item, index) {
                var key = (prefix ? prefix + '-' : '') + 'check' + (index + 1);
                var label = create('label', 'tick-item');
                var box = create('input');
                box.type = 'checkbox';
                var text = create('span', 'tick-text');
                while (item.firstChild) text.appendChild(item.firstChild);
                label.appendChild(box);
                label.appendChild(text);
                item.appendChild(label);
                box.checked = forms.get(moduleId)[key] === '1';
                box.addEventListener('change', function () {
                    forms.set(moduleId, key, box.checked ? '1' : '');
                });
                boxes.push({ key: key, box: box });
            });
            function sync() {
                var saved = forms.get(moduleId);
                boxes.forEach(function (entry) {
                    entry.box.checked = saved[entry.key] === '1';
                });
            }
            document.addEventListener('hegenai:form-change', function (event) {
                if (event.detail.moduleId === moduleId) sync();
            });
            window.addEventListener('storage', function (event) {
                if (event.key === 'hegenai:form:' + moduleId + ':v1') sync();
            });
        });
    }

    // A button with data-copy-target="<id>" copies the text of that element, one line per
    // paragraph or list item (hidden ones too). Used under fixed prompt boxes and in module
    // materials. The label reads "Copied" for a moment, and a status line next to the button
    // says the same for screen readers.
    function linesOf(target) {
        var parts = target.querySelectorAll('p, li');
        if (!parts.length) return target.textContent.trim();
        return Array.prototype.map.call(parts, function (part) {
            return part.textContent.replace(/\s+/g, ' ').trim();
        }).join('\n');
    }

    document.addEventListener('click', function (event) {
        var button = event.target.closest ? event.target.closest('[data-copy-target]') : null;
        if (!button) return;
        var target = document.getElementById(button.getAttribute('data-copy-target'));
        if (!target) return;
        var status = button.parentNode.querySelector('.copy-status');
        if (!status) {
            status = create('span', 'copy-status');
            status.setAttribute('role', 'status');
            button.parentNode.insertBefore(status, button.nextSibling);
        }
        if (!button.hasAttribute('data-label')) button.setAttribute('data-label', button.textContent);
        window.clearTimeout(button.copyTimer);
        status.textContent = '';
        copyText(linesOf(target)).then(function () {
            button.textContent = 'Copied';
            // A short wait so a status line that was just added is announced.
            window.setTimeout(function () { status.textContent = COPIED; }, 50);
            button.copyTimer = window.setTimeout(function () {
                button.textContent = button.getAttribute('data-label');
                status.textContent = '';
            }, 2500);
        }, function () {
            button.textContent = button.getAttribute('data-label');
            status.textContent = NOT_COPIED;
        });
    });

    // A button with data-download-target="<id>" and data-download-name="<file name>" saves
    // the text of that element as a file, read the same way as for copying. Used where a
    // fixed text box or a module material offers its text as a file.
    document.addEventListener('click', function (event) {
        var button = event.target.closest ? event.target.closest('[data-download-target]') : null;
        if (!button) return;
        var target = document.getElementById(button.getAttribute('data-download-target'));
        if (!target) return;
        var status = button.parentNode.querySelector('.copy-status');
        if (!status) {
            status = create('span', 'copy-status');
            status.setAttribute('role', 'status');
            button.parentNode.appendChild(status);
        }
        try {
            status.textContent = 'Downloaded ' + saveTextFile(linesOf(target), button.getAttribute('data-download-name')) + '.';
        } catch (error) {
            status.textContent = 'Could not download. Copy the text instead.';
        }
    });

    window.HEGenAIMakeIt = { renderPrompt: renderPrompt, setupChecklists: setupChecklists };
})();
