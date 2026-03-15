
chrome.storage.local.get(["hands"], function(result) {
    var hands = result.hands || [];
    constructPage(hands);
    updateStats(hands);
    setupActions(hands);
});

function constructPage(hands) {
    var main = document.getElementById("main");
    main.innerHTML = "";

    if (!hands || hands.length === 0) {
        main.innerHTML = '<div class="empty-msg">Chưa có lịch sử ván bài nào.<br>Hãy chơi vài ván trên PokerNow để bắt đầu ghi lại!</div>';
        return;
    }

    // Show most recent hands first
    for (var i = hands.length - 1; i >= 0; i--) {
        var hand = hands[i];
        if (!hand || typeof hand !== 'string') continue;

        var block = document.createElement('div');
        block.className = 'hand-block';

        var label = document.createElement('span');
        label.className = 'hand-number';
        label.textContent = '🃏 Ván #' + (i + 1);

        var content = document.createElement('span');
        content.textContent = hand;

        block.appendChild(label);
        block.appendChild(content);
        main.appendChild(block);
    }
}

function updateStats(hands) {
    var countEl = document.getElementById("hand-count");
    if (!hands || hands.length === 0) {
        countEl.innerHTML = 'Tổng: <b>0</b> ván';
        return;
    }
    var percent = ((hands.length / 2000) * 100).toFixed(0);
    countEl.innerHTML = 'Tổng: <b>' + hands.length + '</b> / 2000 ván (' + percent + '% dung lượng)';

    if (hands.length >= 1800) {
        countEl.innerHTML += ' — <span style="color:#e74c3c;font-weight:700">⚠ Gần đầy!</span>';
    }
}

function setupActions(hands) {
    var allText = '';
    for (var i = 0; i < hands.length; i++) {
        if (hands[i]) allText += hands[i] + '\n\n';
    }

    // Copy button
    document.getElementById("copyAll").addEventListener('click', function () {
        navigator.clipboard.writeText(allText).then(function () {
            var btn = document.getElementById("copyAll");
            btn.textContent = '✅ Đã sao chép!';
            setTimeout(function () { btn.textContent = '📋 Sao chép'; }, 2000);
        }).catch(function () {
            // Fallback
            var ta = document.createElement('textarea');
            ta.value = allText;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            var btn = document.getElementById("copyAll");
            btn.textContent = '✅ Đã sao chép!';
            setTimeout(function () { btn.textContent = '📋 Sao chép'; }, 2000);
        });
    });

    // Download button
    document.getElementById("downloadBtn").addEventListener('click', function () {
        var blob = new Blob([allText], { type: 'text/plain' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        var d = new Date();
        a.download = 'pokernow_history_' + d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0') + '.txt';
        a.click();
        URL.revokeObjectURL(url);
    });
}