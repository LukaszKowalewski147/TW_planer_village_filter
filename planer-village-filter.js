// ==UserScript==
// @name         TW Planer Village Filter
// @namespace    https://github.com/LukaszKowalewski147/TW_planer_village_filter
// @version      1.0.0
// @description  *w budowie*
// @match        https://plemiona-planer.pl/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    function addFilterButton() {
        let textarea = document.querySelector('textarea');

        if (textarea && !document.getElementById('ai-filter-btn')) {
            let btn = document.createElement('button');
            btn.id = 'ai-filter-btn';
            btn.innerText = 'Filtruj (Zostaw X < 480)';

            btn.style.cssText = 'background-color: #d9534f; color: white; border: none; padding: 8px 15px; margin-bottom: 10px; border-radius: 4px; cursor: pointer; font-weight: bold;';
            textarea.parentNode.insertBefore(btn, textarea);

            btn.addEventListener('click', function(e) {
                e.preventDefault();

                let input = textarea.value;
                if (!input) {
                    alert("Pole jest puste! Wklej najpierw zbiórkę z gry.");
                    return;
                }

                let lines = input.split(/\r?\n/);
                let filtered = [];
                let removedCount = 0;
                let regex = /(\d+)\|(\d+)/;

                for(let i = 0; i < lines.length; i++) {
                    let line = lines[i];
                    if(line.trim() === "") continue;

                    let match = line.match(regex);
                    if(match) {
                        let x = parseInt(match[1], 10);
                        if(x < 480) {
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
    }

    function showResultModal(text, removedCount, remainingCount) {
        let existing = document.getElementById('ai-result-modal');
        if (existing) existing.remove();

        // Ciemne tło
        let overlay = document.createElement('div');
        overlay.id = 'ai-result-modal';
        overlay.style.cssText = 'position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.7); z-index: 10000; display: flex; justify-content: center; align-items: center;';

        // Główne okno
        let modal = document.createElement('div');
        modal.style.cssText = 'background: white; padding: 20px; border-radius: 8px; width: 80%; max-width: 800px; display: flex; flex-direction: column; gap: 15px; box-shadow: 0 4px 15px rgba(0,0,0,0.3);';

        // Tytuł
        let title = document.createElement('h3');
        title.innerText = `Przefiltrowano! Usunięto ${removedCount} wiosek. Zostało ${remainingCount} linii.`;
        title.style.margin = '0';
        title.style.color = '#333';

        // Pole tekstowe z wynikiem
        let resultArea = document.createElement('textarea');
        resultArea.value = text;
        resultArea.style.cssText = 'width: 100%; height: 400px; font-family: monospace; padding: 10px; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box;';
        resultArea.readOnly = true;

        // Kontener na przyciski
        let btnContainer = document.createElement('div');
        btnContainer.style.display = 'flex';
        btnContainer.style.justifyContent = 'flex-end';
        btnContainer.style.gap = '10px';

        // Przycisk kopiowania
        let copyBtn = document.createElement('button');
        copyBtn.innerText = 'Kopiuj do schowka';
        copyBtn.style.cssText = 'background: #5cb85c; color: white; border: none; padding: 10px 20px; cursor: pointer; border-radius: 4px; font-weight: bold; transition: 0.2s;';

        // Przycisk zamykania
        let closeBtn = document.createElement('button');
        closeBtn.innerText = 'Zamknij';
        closeBtn.style.cssText = 'background: #6c757d; color: white; border: none; padding: 10px 20px; cursor: pointer; border-radius: 4px; font-weight: bold;';

        copyBtn.onclick = function() {
            navigator.clipboard.writeText(text).then(() => {
                copyBtn.innerText = 'Skopiowano!';
                copyBtn.style.background = '#4cae4c';
                // Reset tekstu po 2 sekundach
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

    setInterval(addFilterButton, 1000);

})();
