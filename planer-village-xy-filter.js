// ==UserScript==
// @name         TW Planer Village XY Filter
// @namespace    https://github.com/LukaszKowalewski147/TW_planer_village_filter
// @version      1.0.5
// @description  Dynamic village filtering by X and Y coordinates
// @match        https://plemiona-planer.pl/*/planer/*
// @exclude      https://plemiona-planer.pl/*/planer/*/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    function addFilterUI() {
        let textareas = document.querySelectorAll('textarea');

        textareas.forEach((textarea) => {

            if (!textarea.dataset.filterAdded) {
                textarea.dataset.filterAdded = "true";

                // Main container for filtering tools
                let container = document.createElement('div');
                container.className = 'filter-container';
                container.style.cssText = 'display: flex; gap: 10px; margin-bottom: 10px; align-items: center; background: #f9f9f9; padding: 10px; border: 1px solid #ddd; border-radius: 4px;';

                // Helper text
                let label = document.createElement('span');
                label.innerText = 'Zostaw wioski, których:';
                label.style.fontWeight = 'bold';

                // Axis selection (X or Y)
                let axisSelect = document.createElement('select');
                axisSelect.innerHTML = '<option value="1">X</option><option value="2">Y</option>';
                axisSelect.style.cssText = 'padding: 5px; border-radius: 4px; border: 1px solid #ccc;';

                // Logical operator selection
                let operatorSelect = document.createElement('select');
                operatorSelect.innerHTML = '<option value="<"><</option><option value=">">></option><option value="<="><=</option><option value=">=">>=</option>';
                operatorSelect.style.cssText = 'padding: 5px; border-radius: 4px; border: 1px solid #ccc;';

                // Field for entering numerical value
                let valueInput = document.createElement('input');
                valueInput.type = 'number';
                valueInput.value = '480';
                valueInput.style.cssText = 'padding: 5px; border-radius: 4px; border: 1px solid #ccc; width: 80px;';

                // Filter button
                let btn = document.createElement('button');
                btn.innerText = 'Filtruj';
                btn.style.cssText = 'background-color: #d9534f; color: white; border: none; padding: 6px 15px; border-radius: 4px; cursor: pointer; font-weight: bold; margin-left: auto;';

                container.appendChild(label);
                container.appendChild(axisSelect);
                container.appendChild(operatorSelect);
                container.appendChild(valueInput);
                container.appendChild(btn);
                textarea.parentNode.insertBefore(container, textarea);

                // Button click event - handles only its OWN textarea
                btn.addEventListener('click', function(e) {
                    e.preventDefault();

                    let input = textarea.value;
                    if (!input) {
                        alert("Pole jest puste! Wklej najpierw zbiórkę z gry.");
                        return;
                    }

                    // Get current settings from the panel
                    let targetAxis = parseInt(axisSelect.value, 10); // 1 for X, 2 for Y
                    let targetOperator = operatorSelect.value;
                    let targetValue = parseInt(valueInput.value, 10);

                    if (isNaN(targetValue)) {
                        alert("Podana wartość nie jest poprawną liczbą!");
                        return;
                    }

                    let lines = input.split(/\r?\n/);
                    let filtered = [];
                    let removedCount = 0;

                    // Group 1 = X, Group 2 = Y
                    let regex = /(\d+)\|(\d+)/;

                    for(let i = 0; i < lines.length; i++) {
                        let line = lines[i];
                        if(line.trim() === "") continue;

                        let match = line.match(regex);
                        if(match) {
                            let coordValue = parseInt(match[targetAxis], 10);
                            let conditionMet = false;

                            switch(targetOperator) {
                                case '<': conditionMet = (coordValue < targetValue); break;
                                case '>': conditionMet = (coordValue > targetValue); break;
                                case '<=': conditionMet = (coordValue <= targetValue); break;
                                case '>=': conditionMet = (coordValue >= targetValue); break;
                            }

                            if(conditionMet) {
                                filtered.push(line);
                            } else {
                                removedCount++;
                            }
                        } else {
                            filtered.push(line);
                        }
                    }

                    showResultModal(filtered.join('\n'), removedCount, filtered.length);
                });
            }
        });
    }

    function showResultModal(text, removedCount, remainingCount) {
        let existing = document.getElementById('result-modal');
        if (existing) existing.remove();

        // Dark background
        let overlay = document.createElement('div');
        overlay.id = 'result-modal';
        overlay.style.cssText = 'position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.7); z-index: 10000; display: flex; justify-content: center; align-items: center;';

        // Main window
        let modal = document.createElement('div');
        modal.style.cssText = 'background: white; padding: 20px; border-radius: 8px; width: 80%; max-width: 800px; display: flex; flex-direction: column; gap: 15px; box-shadow: 0 4px 15px rgba(0,0,0,0.3);';

        // Title
        let title = document.createElement('h3');
        title.innerText = `Przefiltrowano! Odrzucono ${removedCount} linii. Zostało ${remainingCount} linii.`;
        title.style.margin = '0';
        title.style.color = '#333';

        // Text area with result
        let resultArea = document.createElement('textarea');
        resultArea.value = text;
        resultArea.style.cssText = 'width: 100%; height: 400px; font-family: monospace; padding: 10px; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box;';
        resultArea.readOnly = true;

        // Button container
        let btnContainer = document.createElement('div');
        btnContainer.style.display = 'flex';
        btnContainer.style.justifyContent = 'flex-end';
        btnContainer.style.gap = '10px';

        // Copy button
        let copyBtn = document.createElement('button');
        copyBtn.innerText = 'Kopiuj do schowka';
        copyBtn.style.cssText = 'background: #5cb85c; color: white; border: none; padding: 10px 20px; cursor: pointer; border-radius: 4px; font-weight: bold; transition: 0.2s;';

        // Close button
        let closeBtn = document.createElement('button');
        closeBtn.innerText = 'Zamknij';
        closeBtn.style.cssText = 'background: #6c757d; color: white; border: none; padding: 10px 20px; cursor: pointer; border-radius: 4px; font-weight: bold;';

        copyBtn.onclick = function() {
            navigator.clipboard.writeText(text).then(() => {
                copyBtn.innerText = 'Skopiowano!';
                copyBtn.style.background = '#4cae4c';
                // Reset text after 2 seconds
                setTimeout(() => {
                    copyBtn.innerText = 'Kopiuj do schowka';
                    copyBtn.style.background = '#5cb85c';
                }, 2000);
            });
        };

        closeBtn.onclick = function() {
            overlay.remove();
        };

        btnContainer.appendChild(closeBtn);
        btnContainer.appendChild(copyBtn);

        modal.appendChild(title);
        modal.appendChild(resultArea);
        modal.appendChild(btnContainer);
        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        resultArea.select();
    }

    setInterval(addFilterUI, 1000);

})();