/*
*
* Copyright 2020, Ethan Lebowitz, All Rights Reserved
*
*
*
*/


class Player {

    constructor(username, x, y, height, fontSize, seat) {

        this.username = username;
        this.x = x;
        this.y = y;
        this.seat = seat;
        this.height = height;
        this.fontSize = fontSize;

    }

}

class Settings {

    constructor() {

        var self = this;
        this.statsToShow = [];
        this.recordBox = true;
        this.showingHUD = true;
        this.panelOffset = this.getPanelOffset();
        chrome.storage.local.get(['settings'], function (result) {
            //console.log('Value currently is ' + result.settings);
            //self.setStatsToShow(result.settings.stats);
            self.statsToShow = result.settings.panelSettings;
            //console.log(result.settings.stats);
            self.recordBox = result.settings.recordBox;
        });

    }

    checkIfRecordingHands() {

        var self = this;
        chrome.storage.local.get(['settings'], function (result) {
            self.recordBox = result.settings.recordBox;
        });
        return this.recordBox;

    }

    checkIfShowingHUD() {

        var self = this;
        chrome.storage.local.get(['settings'], function (result) {
            self.showingHUD = result.settings.showingHUD;
        });
        return this.showingHUD;

    }

    getPanelOffset() {

        var self = this;
        chrome.storage.local.get(['settings'], function (result) {
            self.panelOffset = result.settings.panelOffset;
        });
        return this.panelOffset;

    }

}

class Panel { //gets made by HUD

    constructor(player, aggregator, playerNumber, settings) {

        this.settings = settings;
        //var canvas = this.getCanvas(); //scale coordinates to canvas size
        var scaleFactor = this.getScaleFactor(); //returns [xScale, yScale]
        this.aggregator = aggregator;
        this.playerNumber = playerNumber;
        this.div = document.createElement("div");
        this.div = this.addCoordinates(player, this.div);
        this.div = this.addPadding(this.div, scaleFactor);
        this.div = this.addText(player, this.div);
        var ID = player.username + "Stats";
        this.div.id = ID;
        this.div.style.background = "rgba(35, 84, 92, 0.6)";
        //console.log(this.div);

    }

    addFontSize(div, player) {

        div.style.fontSize = player.fontSize;
        return div;
        /* var baseFontSize = 15;
        var potatoWidth = 1440; 
        var canvasRes = parseInt(canvas.width, 10);
        var resScale = canvasRes / potatoWidth; //if resolution is potato resScale == 1. else resScale > 1.
        var scaledToResolution = baseFontSize * resScale; //only gonna use width for this
        var scaledFontSize = scaledToResolution * scaleFactor[0]; //just using one of the scale dimensions. both scale dimensions should be the same anyway
        div.style.fontSize = String(scaledFontSize) + "px";
        return div; */

    }

    addStatText(player, div) {

        var stats = this.aggregator.stats;
        //console.log(stats);
        var lines = this.settings.statsToShow;
        //if(statsToDisplay == null){statsToDisplay = ["VPIP", "PFR", "AF"]}
        var tableSize = this.aggregator.handed(this.playerNumber);
        var username = player.username;
        var string = "";
        for (var k = 0; k < lines.length - 1; k++) { //for each line
            if (!(lines[k].length == 0) && !(k == 0)) {
                string = string + "\n";
            }
            for (var i = 0; i < lines[k].length; i++) { //for each stat in line
                var statName = lines[k][i].slice(1, lines[k][i].length); //chop off the label setting on the front
                var labelStatus = lines[k][i].slice(0, 1);
                var dataDict = stats[statName];
                var statText = this.aggregator.getStat(statName, dataDict, tableSize, username);
                if (labelStatus == "l") {
                    string = string + statName + ": " + statText + "/";
                } else if (labelStatus == "n") {
                    string = string + " " + statText + " /";
                }
            }
        }
        div.innerText = string;
        div.style.color = "white";
        return div;
    }

    addText(player, div) {

        div = this.addFontSize(div, player);
        div = this.addStatText(player, div);
        return div;

    }

    addPadding(div, scaleFactor) {

        var top = 2;
        var right = 5;
        var bottom = 2;
        var left = 5;
        var scaledTop = top * scaleFactor[1];
        var scaledRight = right * scaleFactor[0];
        var scaledBottom = bottom * scaleFactor[1];
        var scaledLeft = left * scaleFactor[0];
        div.style.padding = "2px 5px 2px 5px"; //top right bottom left
        return div;

    }

    getCanvasDimensions(canvas) { //canvas resolution dimensions

        var canvasWidth = parseInt(canvas.width, 10);
        var canvasHeight = parseInt(canvas.height, 10);
        return [canvasWidth, canvasHeight];

    }

    getCanvasAbsoluteDimensions(canvas) { //actual dimensions of canvas on page

        var canvasAbsoluteWidth = canvas.offsetWidth;
        var canvasAbsoluteHeight = canvas.offsetHeight;
        return [canvasAbsoluteWidth, canvasAbsoluteHeight];

    }

    getScaleFactor() {

        return [1, 1];

    }

    getXOffset(div) {

        var offset = this.settings.getPanelOffset();
        return offset[0]

    }

    getYOffset(div) {

        var offset = this.settings.getPanelOffset();
        //console.log(offset[1])
        return -offset[1] //flip sign

    }

    addCoordinates(player, div) {

        var x = parseFloat(player.x.replace("px", ""));
        var y = parseFloat(player.y.replace("px", ""));
        var yShift = 0.75 * parseFloat(player.height.replace("px", ""));
        yShift += this.getYOffset();
        //console.log(yShift);
        var xShift = this.getXOffset();

        div.style.position = "absolute";
        div.style.top = String(y + yShift) + "px";
        div.style.left = String(x + xShift) + "px";
        div.style.zIndex = "99";
        //console.log(y);

        return div;

    }

    /* findFirstDescendant(parent, tagname){ //https://stackoverflow.com/questions/236624/how-to-access-html-element-without-id
        parent = document.getElementById(parent);
        var descendants = parent.getElementsByTagName(tagname);
        if ( descendants.length ){
            return descendants[0];
        }
        return null;
    } */

}

class HUD { //class for hud graphical overlay. gets made by 

    constructor(aggregator, settings, builder) {
        this.settings = settings
        this.aggregator = aggregator;
        this.playerNumber = 0; //so that panel knows what table size stats to show
        //this.activeStatsPanelIDs = [];
        this.waitForGameToLoad();
        this.builder = builder; //to pass seat number to
        this.tableDiv = document.body;
    }

    initializePotObserver() { //begin watching the pot size for new hands (when pot becomes 0.00 again)
        //console.log("watch the pot");

        //const targetNode = document.getElementsByClassName('table-pot-size')[0];
        const targetNode = document.getElementsByClassName('dealer-button-ctn')[0];
        const config = { attributes: true, childList: true, subtree: true };

        const callback = function (mutationsList, observer) {
            scraper.getLog();
        };

        const observer = new MutationObserver(callback);
        observer.observe(targetNode, config);
    }

    initializeHUD() {

        //console.log(settings.statsToShow);
        this.n_seats = 10; //I don't believe there are any other options on pokernow
        this.builder.setSeatNumber(this.n_seats);
        this.players = this.retrievePlayerData(this.n_seats);
        //this.aggregator.playerNames = this.players;
        this.display(this.players, this.settings);

    }

    getTableDiv() {
        var tableDiv = document.getElementsByClassName("table")[0];
        return tableDiv;
    }

    createHUDdiv() {

        var tableDiv = this.tableDiv;
        var div = document.createElement("div");
        div.id = "HUD";
        tableDiv.appendChild(div);

    }

    HUDloop(iteration) {

        this.sleep(500).then(() => {
            if (this.settings.checkIfShowingHUD()) {
                this.initializeHUD();
            } else { this.clearDisplay(); }
            /* if(iteration % 8 == 0){ //only request logs every 4 seconds
                scraper.getLog();
            } */
            getStats(this.aggregator); //every update of the HUD retrieve stats from memory and store them in the aggregator stats variable
            if (typeof potOddsWidget !== 'undefined') { potOddsWidget.update(); }
            this.HUDloop(iteration + 1);
        })

    }

    sleep(ms) { //https://www.sitepoint.com/delay-sleep-pause-wait/
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async waitForPlayersToLoad() {
        var self = this; //"this" is not available in the promise because async stuff runs in the context of the window
        var loaded = await new Promise(function (resolve, reject) {
            //console.log("checking");
            var youLoaded = false;
            var userDiv = document.getElementsByClassName("table-player-name")[0];
            if (!(userDiv == null)) { youLoaded = true; }
            console.log(youLoaded);

            if (!youLoaded) {
                self.sleep(500).then(() => {
                    resolve(self.waitForPlayersToLoad());//should resolve down stack
                })
            }
            if (youLoaded) { resolve(true); }
        })
        //console.log("loaded: "+String(loaded));
        return loaded;
    }

    async waitForGameToLoad() {

        //if(!gameLoaded){this.sleep(500).then(() => { this.waitForGameToLoad(); });}
        var gameLoaded = await this.waitForPlayersToLoad();//.then(this.waitForVariableToLoad("game.players")).then(this.initializeHUD());
        this.builder.getYou();
        this.tableDiv = this.getTableDiv();
        this.createHUDdiv();

        this.initializePotObserver();
        scraper.getFullLog(); //gets last created_at
        this.HUDloop(0);
        //self.sleep(300).then(() => {this.initializeHUD();});//give a moment for players to fill

        return;

    }

    clearDisplay() {
        var HUDdiv = document.getElementById("HUD");
        HUDdiv.innerText = ""; //remove all panels
        if (typeof potOddsWidget !== 'undefined') { potOddsWidget.hide(); }
    }

    display(players, settings) {

        /* for(var i=0; i<players.length; i++){//delete last panel
            var player = players[i];
            var ID = player.username+"Stats";
            this.removeDisplay(ID);
        }
        for(var i=0; i<this.activeStatsPanelIDs.length; i++){ //delete panel if someone stands. Seems i need this loop and above loop for code to function properly
            var ID = this.activeStatsPanelIDs[i];
            this.removeDisplay(ID);
        }
        console.log(this.activeStatsPanelIDs); */
        var HUDdiv = document.getElementById("HUD");
        HUDdiv.innerText = ""; //remove all panels
        this.playerNumber = 0;
        for (var i = 0; i < players.length; i++) {
            var player = players[i];
            if (!(player.username == null)) {
                this.playerNumber++;
            }
        }
        for (var i = 0; i < players.length; i++) { //add new panels
            var player = players[i];
            if (!(player.username == null)) {
                this.createDisplay(player, settings);
            }
        }
    }

    /* removeDisplay(ID){
        var element = document.getElementById(ID);
        if(element !== null){
            element.parentNode.removeChild(element);
        }
        this.activeStatsPanelIDs.splice(this.activeStatsPanelIDs.indexOf(ID), 1);
    } */

    createDisplay(player, settings) {

        var panel = new Panel(player, this.aggregator, this.playerNumber, settings);
        var HUDdiv = document.getElementById("HUD");
        var div = panel.div;
        //var div = document.createElement("div"); //"<div id='stats' style='position: abosolute; top: '"+translatedY+"; left: "+translatedX+";>HELLO</div>"
        //var node = document.createTextNode("This is new. ");
        //div.appendChild(node);
        //if(!this.activeStatsPanelIDs.includes(ID)){
        //this.activeStatsPanelIDs.push(ID);
        //}
        HUDdiv.appendChild(div);

    }

    retrievePlayerData(n_seats) { //gets list of players and info about them
        var players = [];

        var playerDivs = document.getElementsByClassName("table-player");

        for (var i = 0; i < playerDivs.length; i++) {
            var currentPlayer = playerDivs[i];
            if (!currentPlayer.classList.contains("table-player-seat")) {
                var nameDiv = currentPlayer.getElementsByClassName("table-player-name")[0].children[0];
                var name = nameDiv.innerHTML.replaceAll(" ", "__");
                var styles = window.getComputedStyle(playerDivs[i]);
                var x = styles.getPropertyValue("left");
                var y = styles.getPropertyValue("top");
                var height = styles.getPropertyValue("height");
                var fontSize = window.getComputedStyle(nameDiv).getPropertyValue("font-size");
                //console.log(x);
                players.push(new Player(name, x, y, height, fontSize, i));
            }
        }

        return players;
    }

}

class HandBuilder { //gets called by execute()

    constructor(aggregator, settings) {

        this.aggregator = aggregator;
        //console.log(this.you);
        this.currentHand = [""];
        this.currentHandForLogging = [""]; //includes "revealed lines"
        this.dealtLine = "";
        this.handNumber = 0;
        this.hands = [];
        this.recordingHands = false;
        this.stackLines = [];
        this.seatNumber;
        this.settings = settings;
        this.you;
        /* this.statsAggregator = new Aggregator();
        getStats(this.statsAggregator); //gets stats from memory */

    }

    getYou() {  //gets users username from a spot in the code. May need changing if code changes

        /* var userDiv = document.getElementsByClassName("you-player")[0];
        var nameDiv = userDiv.getElementsByClassName("table-player-name")[0];
        
        var name = nameDiv.innerHTML;
        
        this.you = name;
        this.aggregator.setYou(name); */

        var userDiv = document.querySelector(".you-player .table-player-name, [class*='player-you'] .table-player-name, .you-player [class*='name']");
        if (userDiv && userDiv.textContent) {
            var name = userDiv.textContent.trim().replaceAll(" ", "__");
            this.you = name;
            this.aggregator.setYou(name);
            return name;
        }
        return "you";
    }

    addHand(jsonLog) {

        this.currentHand = [""]; //reset log for a new hand
        this.currentHandForLogging = [""];
        //this.stackLines = [""];
        var lastHandOriginal = this.extractLastHand(jsonLog);
        if (lastHandOriginal.length == 0) { return; }
        //convert to donkhouse format here
        var lastHand = this.convertToDonkhouseFormat(lastHandOriginal);

        var previousLastLine = "";
        for (var i = 0; i < lastHand.length; i++) {
            var lastLine = lastHand[i];
            if (!(lastLine == previousLastLine)) {
                var lineWords = lastLine.split(" ");
                //if(lineWords[0] === "you"){lastLine = lastLine.replace("you", this.you);} //translate you to username of user
                //this.currentHandForLogging.push(lastLine);
                if (lastLine.includes("timed out")) { lastLine = lastLine.replace("timed out and ", ""); } //removing "timed out and " leaves only the username and "folded". translates to a basic folded message
                if (lastLine.includes("were dealt")) { this.dealtLine = lastLine; }
                if (lastLine.includes("(") && !lastLine.includes("showed")) { //if there's a parenthasis and it wasn't from a showed statement
                    this.stackLines.push(lastLine);
                    //console.log(this.stackLines);
                }
                if (!lastLine.includes("came through") && !lastLine.includes("added on") && !lastLine.includes("were dealt") && !lastLine.includes("stood up") && !(lastLine.includes("(") && (!lastLine.includes("showed")))) {
                    if (!lastLine.includes("revealed")) {
                        this.currentHand.push(lastLine);
                    }
                    this.currentHandForLogging.push(lastLine);
                    //console.log(lastLine);
                }
                previousLastLine = lastLine;
            }
        }

        this.currentHand[0] = this.stackLines.length.toString() + " players are in the hand";
        this.currentHandForLogging[0] = this.stackLines.length.toString() + " players are in the hand";
        //console.log(this.currentHand);
        //console.log(this.stackLines);
        this.createHand(this.currentHand, this.dealtLine); //passes list of hand lines
        if (this.recordingHands) {
            //console.log("record");
            this.updateHands(); // gets array of hands. again must be done every hand in case user is multitabling //storeHandHistory now gets called from inside updateHands to ensure correct function call order
        } else { this.cleanup(); }
        this.currentHand = [""]; //reset log for a new hand

    }

    position(stackLines, playerIndex) {
        var pos = playerIndex;
        var playerNumber = stackLines.length;
        //pos = (pos + 1) % playerNumber; //shift position to the right
        var positionNames = { 2: ["BB", "SB"], 3: ["SB", "BB", "BU"], 4: ["SB", "BB", "CO", "BU"], 5: ["SB", "BB", "UTG", "CO", "BU"], 6: ["SB", "BB", "UTG", "MP", "CO", "BU"], 7: ["SB", "BB", "UTG", "MP1", "MP2", "CO", "BU"], 8: ["SB", "BB", "UTG", "MP1", "MP2", "MP3", "CO", "BU"], 9: ["SB", "BB", "UTG", "UTG+1", "MP1", "MP2", "MP3", "CO", "BU"], 10: ["SB", "BB", "UTG", "UTG+1", "UTG+2", "MP1", "MP2", "MP3", "CO", "BU"] };

        var positionName = positionNames[parseInt(playerNumber, 10)][pos];
        return positionName;
    }

    removeNameSpecialCharacters(line) {
        if (line.includes("@")) { //&& (line.split(" ").length - line.split(" ").findIndex(word => word === "@")) > 2){ //if the player name is at the beginning and not at the end
            var player = line.split("\"")[1].split("@")[0];
            player = player.substring(0, player.length - 1);//cut off trailing space
            //console.log(player);
            var spacelessPlayer = player.replaceAll(" ", "__"); //two underscores.
            var parenthasislessPlayer = spacelessPlayer.replaceAll("(", "--").replaceAll(")", "--");
            line = line.replace(player, parenthasislessPlayer); //this is to deal with players with spaces in there names
            //console.log(player);
        }
        return line;
    }

    convertToDonkhouseFormat(handLines) {

        var translatedHandLines = [];
        var dealer = "";
        //console.log(handLines);
        //var stackLines = [];

        for (var i = 0; i < handLines.length; i++) {

            var line = handLines[i];

            line = this.removeNameSpecialCharacters(line);
            var player = line.split(" ")[0].split("\"")[1];

            if (line.includes("starting hand")) {
                if (line.includes("dead button")) {
                    dealer = "dead button";
                }
                else {
                    dealer = line.split("dealer: ")[1].split(" ")[0].split("\"")[1];
                }
            }
            //translate dealt line
            if (line.includes("Your hand is")) {
                var hand = line.replace("Your hand is ", "").replace(",", "");
                translatedHandLines.push("you were dealt " + hand);
            }
            //translate stack lines
            if (line.includes("Player stacks: ")) {
                var stackLines = line.replace("Player stacks: ", "").split(" | ");
                var translatedStackLines = [];
                for (var j = 0; j < stackLines.length; j++) {
                    var stackLine = stackLines[j];
                    stackLine = this.removeNameSpecialCharacters(stackLine);
                    player = stackLine.split(" ")[1].split("\"")[1];
                    var stack = stackLine.split("(")[1].replace(")", "");
                    translatedStackLines.push(player + " (" + stack + ", " + "[position]" + ")");
                }
                //console.log(translatedStackLines);
                if (!dealer === "dead button") { //quick fix for infinite loop caused by dead button. Not sure yet if this will cause other problems. Will definitely mess up hand history for that hand.
                    while (!(translatedStackLines[translatedStackLines.length - 1].split(" ")[0] === dealer)) { //if the last guy isn't the dealer shift until they are
                        //console.log(dealer);
                        //console.log(translatedStackLines[translatedStackLines.length-1].split(" ")[0]);
                        var firstElement = translatedStackLines[0];
                        translatedStackLines.shift();
                        translatedStackLines.push(firstElement);
                    }
                }
                //console.log(translatedStackLines);
                for (var j = 0; j < translatedStackLines.length; j++) {
                    var position = this.position(translatedStackLines, j);
                    translatedHandLines.push(translatedStackLines[j].replace("[position]", position));
                }
                //console.log(translatedStackLines);
            }
            //translate blinds
            if (line.includes("posts a small blind of") || line.includes("posts a big blind of")) {
                var blindSize = line.split("blind of ")[1].split(" ")[0];
                translatedHandLines.push(player + " posted " + blindSize);
            }
            //translate raises
            if (line.includes("raises to")) {
                var raiseSize = line.split("raises to ")[1];
                translatedHandLines.push(player + " raised to " + raiseSize);
            }
            //translate folds
            if (line.includes("\" folds")) {
                translatedHandLines.push(player + " folded");
            }
            //translate boards
            if (line.includes("Flop: ") || line.includes("Turn: ") || line.includes("River: ")) {
                var strippedBoard = line.replace("Flop:  ", "").replace("Turn: ", "").replace("River: ", "").replace("[", "").replace("]", "").replaceAll(",", "").replace("Flop: ", ""); //last replace statement is in case they ever remove the wierd two spaces after flop in the log
                translatedHandLines.push("board: " + strippedBoard);
            }
            //translate calls
            if (line.includes(" calls ")) {
                var callSize = line.split(" calls ")[1];
                translatedHandLines.push(player + " called " + callSize);
            }
            //translate bets
            if (line.includes(" bets ")) {
                var betSize = line.split(" bets ")[1];
                translatedHandLines.push(player + " bet " + betSize);
            }
            //translate showdowns
            if (line.includes(" shows a ")) {
                var hand = line.split(" shows a ")[1].replace(",", "").replace(".", "");
                translatedHandLines.push(player + " showed " + hand);
            }

            if (line.includes(" collected ")) {
                var wonAmount = line.split(" collected ")[1].split(" ")[0];
                translatedHandLines.push(player + " won " + wonAmount + " chips");
            }
            //translate checks
            if (line.includes(" checks")) {
                translatedHandLines.push(player + " checked");
            }

        }

        //console.log(translatedHandLines);
        return translatedHandLines;

    }

    /* while(inPlayerLines){
        var currentLine = lines[lines.length-currentLineOffset];
        if(currentLine.includes("(") && (!currentLine.includes(":"))){ //if there's a parenthasis and no one said it in the chat
            currentLineOffset++;
            stackLines.push(currentLine);
        }
        else{
            inPlayerLines = false;
        }
        console.log(currentLine);
        console.log(currentLineOffset);
    }
    var players = currentLineOffset - 2;
    for(var i = stackLines.length-1; i > -1; i--){ //since we added the stacklines going up the chat we have to reverse the order
        builder.addLine(stackLines[i].replace(" are in the hand.", "")); //send to hand builder and strip out " are in the hand cause that confuses it"
    }
    lastLine = players.toString() + " players are in the hand" */

    extractLastHand(jsonLog) {

        var handStart;
        var handEnd;
        try {
            for (var i = 0; i < Object.keys(jsonLog.logs).length; i++) { //get hand end
                var line = jsonLog.logs[i].msg;
                if (!line) continue;
                if (line.includes("ending hand #")) { //once we get out of the stack lines
                    handEnd = i;
                }
                if ((handEnd != undefined) && line.includes("starting hand #")) { //check if handEnd is already set, otherwise we run the risk of just pulling out a partial currently running hand instead of the last complete hand
                    handStart = i;
                    break;
                }
            }
        } catch (e) {
            console.error('[PokerHUD] Lỗi trích xuất ván bài:', e);
            return [];
        }

        if (handStart === undefined || handEnd === undefined) {
            return []; // Không tìm thấy ván bài hoàn chỉnh
        }

        var handLines = [];

        var logs = jsonLog.logs;
        for (var i = handStart; i >= handEnd; i--) {
            var message = logs[i].msg;
            if (message) handLines.push(message);
        }

        return handLines;

    }

    cleanup() {

        //console.log("cleanup");
        this.currentHandForLogging = [""]; //these must all be cleared after the history string is created
        this.dealtLine = "";
        this.stackLines = [];

    }

    storeHandHistory() {

        if (this.hands.length >= 2000) {
            if (!this.sentHistorySizeAlert) {
                alert('Lịch sử ván bài đã đầy (2.000 ván). Hãy sao chép nội dung và nhấn "ĐXóa lịch sử" để tiếp tục ghi. Thống kê vẫn được cập nhật bình thường.');
                this.sentHistorySizeAlert = true;
            }
            this.cleanup();
            return;
        } else {
            this.sentHistorySizeAlert = false;
        }

        var logString = '';
        try {
            logString = this.convertToPokerStarsFormat(
                this.currentHandForLogging, this.dealtLine, this.stackLines
            );
        } catch (e) {
            console.error('[PokerHUD] Lỗi ghi lịch sử ván bài:', e);
        }
        this.cleanup();
        this.handNumber += 1;
        if (logString) { this.hands.push(logString); }
        var self = this;
        chrome.storage.local.set({ 'hands': self.hands }, function () {
            console.log('[PokerHUD] Đã lưu lịch sử ván #' + self.handNumber);
            // Phân tích tỷ lệ thắng sau mỗi ván
            if (typeof winRateTracker !== 'undefined') {
                winRateTracker.analyze(self.hands);
            }
        });
    }

    updateHands() { //setting this.handNumber to what it currently is

        var self = this;
        chrome.storage.local.get(['hands'], function (result) {
            self.hands = result.hands;
            self.storeHandHistory();
        });

    }

    setSeatNumber(n) {
        this.seatNumber = n;
    }

    convertToPokerStarsFormat(handLines, dealtLine, stackLines) {

        //console.log(handLines.slice());
        //console.log(dealtLine);
        //console.log(stackLines.slice());

        var history = "";

        var sb = handLines[1].split(" ")[2];
        var bb = handLines[2].split(" ")[2];
        var date = new Date();
        var year = date.getFullYear().toString();
        var month = (date.getMonth() + 1).toString();
        if (month.length == 1) { month = "0" + month; }
        var day = date.getDate().toString();
        if (day.length == 1) { day = "0" + day; }
        var hour = date.getHours().toString();
        if (hour.length == 1) { hour = "0" + hour; }
        var minute = date.getMinutes().toString();
        if (minute.length == 1) { minute = "0" + minute; }
        var second = date.getSeconds().toString();
        if (second.length == 1) { second = "0" + second; }
        var timezone = date.toLocaleTimeString('en-us', { timeZoneName: 'short' }).split(' ')[2];

        history = "Hold'em No Limit (" + sb + "/" + bb + ") - " + year + '/' + month + '/' + day + ' ' + hour + ':' + minute + ':' + second + ' ' + timezone + '\n'

        var tabTitle = document.getElementsByTagName('title')[0].innerHTML;
        var tableName = tabTitle.slice(0, tabTitle.length - " - donkhouse.com".length);
        var seatNumber = this.seatNumber;
        //console.log(seatNumber);
        var buttonSeatNumber;
        var buttonAbbrv = "BU)"; //parenthasis is included so that someone with BU in their name won't trigger a false positive
        if (stackLines.length == 2) {
            buttonAbbrv = "SB)"; //when headsup the chat says SB instead of BU
        }
        for (var i = 0; i < stackLines.length; i++) {
            var line = stackLines[i];
            if (line.includes(buttonAbbrv)) {
                buttonSeatNumber = i + 1;
            }
        }

        history = history + "Table '" + tableName + "' " + seatNumber.toString() + "-max Seat #" + buttonSeatNumber.toString() + " is the button\n"

        for (var i = 0; i < stackLines.length; i++) {
            var line = stackLines[i];
            var seat = i + 1;
            var username = line.split(" ")[0];
            var chips = line.split(" ")[1].slice(1, line.split(" ")[1].length - 1);
            history = history + "seat " + seat.toString() + ": " + username + " (" + chips + " in chips)\n";
        }

        var sbUser = handLines[1].split(" ")[0];
        var sbSize = handLines[1].split(" ")[2];

        history = history + sbUser + ": posts small blind " + sbSize + "\n";

        var bbUser = handLines[2].split(" ")[0];
        var bbSize = handLines[2].split(" ")[2];

        history = history + bbUser + ": posts big blind " + bbSize + "\n";

        if (dealtLine != "") {
            history = history + "*** HOLE CARDS ***\n";

            var selfUsername = dealtLine.split(" ")[0];
            this.getYou(); // dynamically update this.you 
            if (this.you && this.you !== "None" && this.you !== "you") {
                selfUsername = this.you;
            }

            var firstCard = this.replaceSymbol(dealtLine.split(" ")[3]);
            var secondCard = this.replaceSymbol(dealtLine.split(" ")[4]);

            history = history + "Dealt to " + selfUsername + " [" + firstCard + " " + secondCard + "]\n";
        }

        var street = 0;
        var firstShow = true;
        for (var i = 3; i < handLines.length; i++) {
            var line = handLines[i]; // needs to not affect hand history
            if (line.includes("showed") && firstShow) {
                history = history + "*** SHOW DOWN ***\n";
                firstShow = false;
            }
            if (line.includes("board")) {
                history = history + this.translateBoard(line, street);
                street += 1;
            } else {
                history = history + this.translateAction(line);
            }
        }

        return history;

    }

    translateBoard(line, street) {
        var line = this.replaceSymbol(line);
        var streets = ["FLOP", "TURN", "RIVER"];
        var streetSizes = { 0: [7, 15], 1: [16, 18], 2: [19, 21] };

        var boardLine = "*** " + streets[street] + " ***"

        var lastChop = 0; // for use in double board situations
        for (var i = 0; i < street + 1; i++) {
            //console.log(i);
            boardLine = boardLine + " [";
            var chopStart = streetSizes[i][0];
            var chopEnd = streetSizes[i][1];
            lastChop = chopEnd;
            boardLine = boardLine + line.slice(chopStart, chopEnd);
            boardLine = boardLine + "]";
        }

        if (line.includes("/")) { //if it's ran twice or is a double board
            boardLine = boardLine + " / ";
            lastChop = lastChop + " / ".length - streetSizes[0][0];
            for (var i = 0; i < street + 1; i++) {
                boardLine = boardLine + " [";
                var chopStart = streetSizes[i][0] + lastChop;
                var chopEnd = streetSizes[i][1] + lastChop;
                boardLine = boardLine + line.slice(chopStart, chopEnd);
                boardLine = boardLine + "]";
            }
        }

        boardLine = boardLine + "\n";

        return boardLine;
    }

    translateAction(line) {
        var username = line.split(" ")[0];
        var action = line.split(" ")[1];
        var newAction = "";
        if (action == "bet") { newAction = "bets " + line.split(" ")[2]; }
        else if (action == "called") { newAction = "calls " + line.split(" ")[2]; }
        else if (action == "checked") { newAction = "checks"; }
        else if (action == "folded") { newAction = "folds"; }
        else if (action == "raised") { newAction = "raises to " + line.split(" ")[3]; }
        else if (action == "mucked") { newAction = "mucks hand"; }
        else if (action == "revealed") { newAction = "reveals " + this.replaceSymbol(line.slice(username.length + action.length + 2, line.length)); }
        else if (action == "showed") {
            var firstCard = this.replaceSymbol(line.split(" ")[2]);
            var secondCard = this.replaceSymbol(line.split(" ")[3]);
            newAction = "shows [" + firstCard + " " + secondCard + "]";
        }
        else if (action == "won") { newAction = "wins " + line.split(" ")[2]; }

        var translatedLine = username + ": " + newAction + "\n";
        return translatedLine;
    }

    replaceSymbol(card) {
        var card = card;
        card = card.replaceAll("10", "T");
        card = card.replaceAll("♥", "h");
        card = card.replaceAll("♦", "d");
        card = card.replaceAll("♠", "s");
        card = card.replaceAll("♣", "c");
        return card;
    }

    createHand(handLines) {

        this.aggregator.requestServerAnalysis(handLines);

    }

}

/* function store(key, value){ //for stats dict: key is player, value is {statName:statValue}. I think this function is never called?
	
    chrome.storage.local.set({key: value}, function() { 
        console.log(key + ' is set to ' + value);
    });
	
} */

function getStats(aggregator) {

    chrome.storage.local.get(["stats"], function (result) {
        aggregator.stats = result["stats"];//["stats"];
        //console.log("STATS");
        //console.log(aggregator.stats);
        //console.log(JSON.stringify(aggregator.stats));
        aggregator.unpackStats();
    });

}

class Aggregator {

    constructor() {

        this.stats = {};
        this.you = "";

    }

    setYou(you) {
        this.you = you;
    }

    handed(hand) {
        var number = 0;
        if (parseInt(hand, 10) === hand) { //if an int is input
            number = hand;
        }
        else {
            number = parseInt(hand.playerNumber, 10);
        }
        if (number == 2) {
            return "heads up";
        }
        if (number > 2 && number < 7) {
            return "short handed";
        }
        if (number > 6 || number == 1) {
            return "full ring";
        }
    }

    /* getNumberOfHands(username, tableSize){
    	
        var data = this.getData(this.stats["VPIP"], tableSize, username);
        return data[1];
    	
    } */

    getData(dataDict, tableSize, player) { //get list representation of the data from a path of player and . player argument is username, not a Player object
        dataDict = this.makePath(dataDict, tableSize, player);
        return dataDict[player][tableSize];
    }

    makePath(dataDict, tableSize, player) {
        if (dataDict == null) {
            dataDict = {};
        }
        if (!Object.keys(dataDict).includes(player)) {
            dataDict[player] = {};
        }
        if (!Object.keys(dataDict[player]).includes(tableSize)) {//{player:{tableSize:[handsPlayed, totalHands]}}
            dataDict[player][tableSize] = [0, 0];
        }
        return dataDict;
    }

    getStat(statName, dataDict, tableSize, username) {

        var percentStats = ["VPIP", "PFR", "3B", "4B", "F3", "WTSD", "CB", "2B", "3Ba", "FC", "F2B", "F3B"];//stats that are represented as a percent
        var nonPercentStats = ["AF", "H"];

        var data = this.getData(dataDict, tableSize, username);
        var string = "";
        if (statName == "H") {
            string = "(" + data[1] + ")"
        } else if (data[1] == 0) {
            if (percentStats.includes(statName)) {
                string = "0.0";
            } else {
                string = "0.00";
            }
        } else if (percentStats.includes(statName)) {
            string = ((data[0] / data[1]) * 100).toFixed(1);
        } else {
            string = (data[0] / data[1]).toFixed(2);
        }
        return string;

    }

    /* printStats(tableSize, players){
    	
        var statKeys = Object.keys(this.stats);
        var handPlayers = [...players];
        var dict = {};
    	
        for(var i=0; i<statKeys.length; i++){
            var stat = statKeys[i]; //stat name
            var statData = this.stats[stat]; //data in stat name (dict with keys as player data)
            for(var j=0; j<Object.keys(statData).length; j++){
                var player = Object.keys(statData)[j];
                if(!Object.keys(dict).includes(player)){
                    dict[player] = [];//[this.stats["VPIP"][player][tableSize][1]];
                }
                try{
                    dict[player].push(stat +": "+ String(statData[player][tableSize][0]/statData[player][tableSize][1]));
                }catch{}
            }
        }
        for(var i=0; i<players.length; i++){
            var player = players[i];
            console.log(player);
            console.log(dict[player]);
        }
    	
    } *///////

    allStats() {
        //return {"VPIP":this.VPIPdata, "PFR":this.PFRdata, "AF": this.AFdata, "3B":this.threeBetData, "4B":this.fourBetData, "F3":this.F3data, "WTSD":this.WTSDdata, "CB":this.CBdata, "2B":this.twoBarrelData, "3B":this.threeBarrelData, "FC":this.FCdata, "F2":this.F2Bdata, "F3B":this.F2Bdata};
        return ["H", "VPIP", "PFR", "AF", "3B", "4B", "F3", "WTSD", "CB", "2B", "3Ba", "FC", "F2B", "F3B"];
    }

    unpackStats() {

        var statKeys = Object.keys(this.stats);
        var statList = this.allStats();

        for (var i = 0; i < statList.length; i++) {
            var stat = statList[i]
            if (!statKeys.includes(stat)) {//make empty directory for every stat that doesn't exist yet
                this.stats[statList[i]] = {};
            }
        }
        this.HandsData = this.stats["H"];
        this.VPIPdata = this.stats["VPIP"];  //{player:{tableSize:[handsPlayed, totalHands]}}
        this.PFRdata = this.stats["PFR"];
        this.AFdata = this.stats["AF"]; //{player:{tableSize:[aggressiveActions, actions]}}
        this.threeBetData = this.stats["3B"];
        this.fourBetData = this.stats["4B"];
        this.F3data = this.stats["F3"];
        this.WTSDdata = this.stats["WTSD"];
        this.CBdata = this.stats["CB"];
        this.twoBarrelData = this.stats["2B"];
        this.threeBarrelData = this.stats["3Ba"];
        this.FCdata = this.stats["FC"];
        this.F2Bdata = this.stats["F2B"];
        this.F3Bdata = this.stats["F3B"];

    }

    packStats(HandsData, VPIPdata, PFRdata, AFdata, threeBetData, fourBetData, F3data, WTSDdata, CBdata, twoBarrelData, threeBarrelData, FCdata, F2Bdata, F3Bdata) {

        this.stats["H"] = HandsData;
        this.stats["VPIP"] = VPIPdata;
        this.stats["PFR"] = PFRdata;
        this.stats["AF"] = AFdata;
        this.stats["3B"] = threeBetData;
        this.stats["4B"] = fourBetData;
        this.stats["F3"] = F3data;
        this.stats["WTSD"] = WTSDdata;
        this.stats["CB"] = CBdata;
        this.stats["2B"] = twoBarrelData;
        this.stats["3Ba"] = threeBarrelData;
        this.stats["FC"] = FCdata;
        this.stats["F2B"] = F2Bdata;
        this.stats["F3B"] = F3Bdata;

        //console.log(this.stats);

    }

    storeStats(HandsData, VPIPdata, PFRdata, AFdata, threeBetData, fourBetData, F3data, WTSDdata, CBdata, twoBarrelData, threeBarrelData, FCdata, F2Bdata, F3Bdata) {
        if (arguments.length > 0) { //if dicts got passed in as args then they need packing. otherwise we are just storing the current stats dict (which we do when restoring and assimilating dicts)
            this.packStats(HandsData, VPIPdata, PFRdata, AFdata, threeBetData, fourBetData, F3data, WTSDdata, CBdata, twoBarrelData, threeBarrelData, FCdata, F2Bdata, F3Bdata); //packs stats into this.stats
        }
        chrome.storage.local.set({ "stats": this.stats }, function () {
            console.log('Value is set to ' + this.stats);
        });

    }

    requestServerAnalysis(handLines) {

        chrome.runtime.sendMessage({ "handLines": handLines, "stats": this.stats, "command": "requestServerAnalysis", "you": this.you }, function (response) {
            console.log(response.confirmation);
        });

    }

    assimilate(newData) {
        var nativeStats = this.stats;
        var dataStats = Object.keys(newData);
        dataStats.forEach(function (stat) {
            var statData = dataStats.stat;
            Object.keys(statData).forEach(function (name) {
                var nameData = statData.name;
                Object.keys(nameData).forEach(function (tableSize) {
                    var data = nameData.tableSize();
                    var nativeDataDict = nativeStats.stat;
                    var nativeDataPoint = getData(nativeDataDict, tableSize, name);
                    var newDataPoint = newData.stat.name.tableSize;
                    var assimilatedDataPoint = [nativeDataPoint[0] + newDataPoint[0], nativeDataPoint[1] + newDataPoint[1]];
                    this.stats.stat.name.tableSize = assimilatedDataPoint;
                })
            })
        })
    }

}

class LogScraper {

    constructor() {
        this.lastHandNumber = 0;
        this.lastCreatedAt = 0; //holds last created at number to reduce server load.
        //this.getFullLog(); //sets lastCreatedAt
    }

    removeChat(chatText) {

        var jHtmlObject = jQuery("<p>" + chatText);
        var editor = jQuery("<p>").append(jHtmlObject);
        editor.find(".speech_container_yyy").remove();
        var newHtml = editor.html();
        var activityText = newHtml;
        return activityText;

    }

    seperateIntoLines(chat) {

        var chatLines = chat.split("<br>");
        for (var i = 0; i < chatLines.length; i++) {
            chatLines[i] = chatLines[i].replace(/(<([^>]+)>)/ig, "");
        }
        return chatLines;

    };

    //extractHand(){}

    httpGetAsync(theUrl, callback) {//https://stackoverflow.com/questions/247483/http-get-request-in-javascript
        var xmlHttp = new XMLHttpRequest();
        var self = this;
        xmlHttp.onreadystatechange = function () {
            if (xmlHttp.readyState == 4 && xmlHttp.status == 200)
                callback(xmlHttp.responseText, self);
        }
        xmlHttp.open("GET", theUrl, true); // true for asynchronous 
        xmlHttp.send(null);
    }

    processLog(text, self) {
        var jsonLog;
        try {
            if (typeof text === 'string') {
                jsonLog = JSON.parse(text);
            } else if (typeof text === 'object' && text !== null) {
                jsonLog = text;
            } else { return; }
        } catch (e) { console.error('[PokerHUD] Lỗi parse log:', e); return; }

        if (!jsonLog || !Array.isArray(jsonLog.logs) || jsonLog.logs.length === 0) return;

        var searchDepth = Math.min(10, jsonLog.logs.length - 1);

        for (var i = searchDepth; i >= 0; i--) {
            var message = jsonLog.logs[i].msg;
            if (!message) continue;
            if (message.includes('ending hand #')) {
                self.lastCreatedAt = jsonLog.logs[i].created_at;
                var number = parseInt(message.split('#')[1].split(' ')[0], 10);
                if (number > self.lastHandNumber) {
                    self.lastHandNumber = number;
                    builder.addHand(jsonLog);
                }
            }
        }
    }

    setInitialCreatedAt(text, self) {
        var jsonLog;
        try {
            if (typeof text === 'string') {
                jsonLog = JSON.parse(text);
            } else if (typeof text === 'object' && text !== null) {
                jsonLog = text;
            } else { return; }
        } catch (e) { console.error('[PokerHUD] Lỗi parse log ban đầu:', e); return; }
        if (!jsonLog || !Array.isArray(jsonLog.logs) || jsonLog.logs.length === 0) return;
        self.lastCreatedAt = jsonLog.logs[0].created_at || 0;
    }

    getFullLog() {
        var currentURL = window.location.href;
        this.httpGetAsync(window.location.href + "/log", this.setInitialCreatedAt);
    }

    getLog() {
        builder.recordingHands = settings.checkIfRecordingHands();
        var currentURL = window.location.href;
        this.httpGetAsync(window.location.href + "/log?after_at=" + this.lastCreatedAt, this.processLog);
    }

}

// ============================================================
//  WIN RATE TRACKER — phân tích tỉ lệ thắng từ lịch sử
// ============================================================
class WinRateTracker {

    constructor() {
        this.winCount = 0;
        this.totalHands = 0;
        this.recentWins = []; // mảng true/false, 20 ván gần nhất
        this.streak = 0;  // +N=thắng liên/ -N=thua liên
        this.lastUpdated = 0;
    }

    // Lấy tên hiện tại của người chơi từ DOM
    _getCurrentYouName() {
        var selectors = [
            ".you-player .table-player-name",
            "[class*='player-you'] .table-player-name",
            ".you-player [class*='name']"
        ];
        for (var i = 0; i < selectors.length; i++) {
            var el = document.querySelector(selectors[i]);
            if (el && el.textContent && el.textContent.trim()) {
                return el.textContent.trim().replaceAll(" ", "__");
            }
        }
        return null;
    }

    // Đọc tên người chơi (you) từ lịch sử PokerStars format
    _extractYouName(handStr) {
        var m = handStr.match(/Dealt to ([^\s\[]+)/);
        return m ? m[1] : null;
    }

    // Trích xuất tất cả tên người chơi từ dòng seat
    _extractAllPlayers(handStr) {
        var players = [];
        var lines = handStr.split('\n');
        for (var i = 0; i < lines.length; i++) {
            var m = lines[i].match(/^seat \d+:\s+(\S+)\s+\(/i);
            if (m) players.push(m[1]);
        }
        return players;
    }

    // Trích xuất danh sách người thắng từ hand string
    _extractWinners(handStr) {
        var winners = [];
        var lines = handStr.split('\n');
        for (var i = 0; i < lines.length; i++) {
            var m = lines[i].match(/^(\S+)\s*:\s*wins\b/i);
            if (m) winners.push(m[1]);
            var m2 = lines[i].match(/^(\S+)\s+collected\b/i);
            if (m2) winners.push(m2[1]);
        }
        return winners;
    }

    // Kiểm tra ván đó "you" có thắng không — logic mới mạnh mẽ hơn
    _didYouWin(handStr, youName) {
        if (!youName) return null;

        var winners = this._extractWinners(handStr);
        if (winners.length === 0) return null; // không tìm thấy ai thắng

        // So sánh trực tiếp
        for (var i = 0; i < winners.length; i++) {
            if (winners[i].toLowerCase() === youName.toLowerCase()) return true;
        }

        return false;
    }

    // Phân tích toàn bộ mảng hands
    analyze(hands) {
        if (!Array.isArray(hands) || hands.length === 0) return;
        if (hands.length === this.lastUpdated) return;
        this.lastUpdated = hands.length;

        var wins = 0;
        var total = 0;
        var recent = [];
        var currentYouName = this._getCurrentYouName();

        for (var i = 0; i < hands.length; i++) {
            var hand = hands[i];
            if (!hand || typeof hand !== 'string') continue;

            var youName = this._extractYouName(hand);

            // Sửa lỗi tên "you" bằng cách tìm tên thật
            if (!youName || youName === "you" || youName === "None") {
                if (currentYouName) {
                    youName = currentYouName;
                } else {
                    // Fallback: Tìm trong danh sách người chơi
                    var allPlayers = this._extractAllPlayers(hand);
                    var winners = this._extractWinners(hand);
                    // Nếu chỉ có 1 người thắng và họ nằm trong danh sách → bỏ qua ván này vì ko đủ dữ liệu
                    continue;
                }
            }

            var won = this._didYouWin(hand, youName);
            if (won === null) continue;
            total++;
            if (won) wins++;
            recent.push(won);
        }

        this.winCount = wins;
        this.totalHands = total;
        this.recentWins = recent.slice(-20);

        // Tính streak
        var streak = 0;
        var lastResult = this.recentWins.length > 0
            ? this.recentWins[this.recentWins.length - 1] : null;
        if (lastResult !== null) {
            for (var j = this.recentWins.length - 1; j >= 0; j--) {
                if (this.recentWins[j] === lastResult) { streak++; }
                else { break; }
            }
            this.streak = lastResult ? streak : -streak;
        }
    }

    getWinRate() {
        if (this.totalHands === 0) return null;
        return ((this.winCount / this.totalHands) * 100).toFixed(1);
    }

    getRecentWinRate() {
        if (this.recentWins.length === 0) return null;
        var w = this.recentWins.filter(function (x) { return x; }).length;
        return ((w / this.recentWins.length) * 100).toFixed(1);
    }

    getPrediction() {
        var recent = parseFloat(this.getRecentWinRate());
        if (isNaN(recent)) return null;
        if (this.streak <= -5) return { text: 'Đang thua nhiều — nên nghỉ tay', color: '#e74c3c', icon: '🛑' };
        if (this.streak <= -3) return { text: 'Đang thua liên tiếp — cẩn thận', color: '#e74c3c', icon: '⚠' };
        if (this.streak >= 5) return { text: 'HOT STREAK — đang lên!', color: '#9b59b6', icon: '🔥' };
        if (this.streak >= 3) return { text: 'Đang thắng liên tiếp — giữ phong độ', color: '#2ecc71', icon: '🔥' };
        if (recent >= 60) return { text: 'Phong độ xuất sắc — chơi tự tin', color: '#2ecc71', icon: '🚀' };
        if (recent >= 50) return { text: 'Phong độ tốt — tiếp tục giữ', color: '#2ecc71', icon: '↑' };
        if (recent >= 40) return { text: 'Phong độ ổn định', color: '#f0c040', icon: '→' };
        if (recent >= 25) return { text: 'Phong độ yếu — chơi cẩn thận', color: '#e67e22', icon: '↓' };
        return { text: 'Phong độ rất kém — nên nghỉ tay', color: '#e74c3c', icon: '🛑' };
    }

    loadAndAnalyze() {
        var self = this;
        chrome.storage.local.get(['hands'], function (result) {
            if (result && Array.isArray(result.hands)) {
                self.analyze(result.hands);
            }
        });
    }
}

// ============================================================
//  POT ODDS WIDGET — real-time overlay on the poker table
// ============================================================
class PotOddsWidget {

    constructor() {
        this.div = null;
        this.minimized = false;
        this._lastAlertEquity = null;
        try { this.minimized = localStorage.getItem("pn-hud-min") === "1"; } catch (e) { }
    }

    // ========== MONTE CARLO EQUITY SIMULATION ==========
    monteCarloEquity(hole, board, iterations) {
        if (!hole || hole.length < 2) return null;
        iterations = iterations || 3000;
        var wins = 0, ties = 0, total = 0;
        var deck = [];
        var suits = ['s', 'h', 'd', 'c'];
        for (var v = 2; v <= 14; v++) {
            for (var si = 0; si < 4; si++) {
                deck.push({ value: v, suit: suits[si] });
            }
        }
        // Remove known cards
        var known = hole.concat(board);
        var remaining = deck.filter(function (c) {
            return !known.some(function (k) { return k.value === c.value && k.suit === c.suit; });
        });
        if (remaining.length < 2) return null;

        for (var i = 0; i < iterations; i++) {
            // Shuffle remaining deck (Fisher-Yates partial)
            var sim = remaining.slice();
            var needed = (5 - board.length) + 2; // community + opponent
            for (var j = sim.length - 1; j > sim.length - 1 - needed && j > 0; j--) {
                var r = Math.floor(Math.random() * (j + 1));
                var tmp = sim[j]; sim[j] = sim[r]; sim[r] = tmp;
            }
            var idx = sim.length - 1;
            // Complete the board
            var fullBoard = board.slice();
            while (fullBoard.length < 5) { fullBoard.push(sim[idx--]); }
            // Opponent hand
            var opp = [sim[idx--], sim[idx--]];

            var myScore = this._handScore(hole, fullBoard);
            var oppScore = this._handScore(opp, fullBoard);

            if (myScore > oppScore) wins++;
            else if (myScore === oppScore) ties++;
            total++;
        }
        return Math.round(((wins + ties * 0.5) / total) * 100);
    }

    _handScore(hole, board) {
        var all = hole.concat(board);
        var vals = {}, suits = {};
        all.forEach(function (c) {
            vals[c.value] = (vals[c.value] || 0) + 1;
            suits[c.suit] = suits[c.suit] || [];
            suits[c.suit].push(c.value);
        });
        var counts = Object.values(vals).sort(function (a, b) { return b - a; });
        var valKeys = Object.keys(vals).map(Number).sort(function (a, b) { return b - a; });

        // Check flush
        var flushSuit = null, flushVals = null;
        for (var s in suits) {
            if (suits[s].length >= 5) {
                flushSuit = s;
                flushVals = suits[s].sort(function (a, b) { return b - a; }).slice(0, 5);
            }
        }

        // Check straight
        var uVals = [...new Set(all.map(function (c) { return c.value; }))].sort(function (a, b) { return b - a; });
        if (uVals.includes(14)) uVals.push(1); // Ace low
        var straightHigh = 0;
        for (var i = 0; i <= uVals.length - 5; i++) {
            if (uVals[i] - uVals[i + 4] === 4) {
                var isSeq = true;
                for (var j = 0; j < 4; j++) {
                    if (uVals[i + j] - uVals[i + j + 1] !== 1) { isSeq = false; break; }
                }
                if (isSeq) { straightHigh = uVals[i]; break; }
            }
        }

        // Straight flush
        if (flushSuit && straightHigh) {
            var fv = flushVals;
            if (fv.includes(14)) fv.push(1);
            fv.sort(function (a, b) { return b - a; });
            for (var i = 0; i <= fv.length - 5; i++) {
                if (fv[i] - fv[i + 4] === 4) {
                    return 8000000 + fv[i];
                }
            }
        }
        if (counts[0] === 4) return 7000000 + valKeys[0] * 15;
        if (counts[0] === 3 && counts[1] >= 2) return 6000000 + valKeys[0] * 15 + valKeys[1];
        if (flushSuit) return 5000000 + flushVals[0] * 15 * 15 + flushVals[1] * 15 + flushVals[2];
        if (straightHigh) return 4000000 + straightHigh;
        if (counts[0] === 3) return 3000000 + valKeys[0] * 15;
        if (counts[0] === 2 && counts[1] === 2) {
            var pairs = [];
            for (var v in vals) { if (vals[v] === 2) pairs.push(Number(v)); }
            pairs.sort(function (a, b) { return b - a; });
            return 2000000 + pairs[0] * 15 + pairs[1];
        }
        if (counts[0] === 2) return 1000000 + valKeys[0] * 15;
        return valKeys[0] * 15 * 15 + valKeys[1] * 15 + valKeys[2];
    }

    // ========== EV CALCULATOR ==========
    calculateEV(equity, pot, callAmount) {
        if (equity == null || pot == null || callAmount == null || callAmount <= 0) return null;
        var eqFrac = equity / 100;
        var evCall = (eqFrac * (pot + callAmount)) - callAmount;
        return Math.round(evCall);
    }

    // ========== TILT DETECTION ==========
    getTiltWarning() {
        if (typeof winRateTracker === 'undefined') return null;
        var streak = winRateTracker.streak;
        if (streak <= -3) {
            var severity = Math.abs(streak);
            if (severity >= 6) return { level: 'critical', text: '🚨 TILT NGHIÊM TRỌNG! Thua ' + severity + ' ván liền — NGHỈ NGAY!', color: '#e74c3c' };
            if (severity >= 4) return { level: 'high', text: '⚠️ Đang tilt! Thua ' + severity + ' ván — nghỉ 5 phút hoặc chơi siêu chặt', color: '#e67e22' };
            return { level: 'medium', text: '⚡ Cảnh báo: Thua ' + severity + ' ván liền — bình tĩnh, chơi chặt hơn', color: '#f0c040' };
        }
        return null;
    }

    // ========== OPPONENT EXPLOITATION ==========
    getExploitTips(aggObj) {
        if (!aggObj || !aggObj.stats) return [];
        var tips = [];
        try {
            var stats = aggObj.stats;
            var you = aggObj.you;
            var vpipD = stats["VPIP"] || {};
            var pfrD = stats["PFR"] || {};
            var afD = stats["AF"] || {};
            var fcD = stats["FC"] || {};
            var f3D = stats["F3"] || {};
            var players = Object.keys(vpipD);

            for (var p = 0; p < players.length && tips.length < 3; p++) {
                var name = players[p];
                if (name === you) continue;
                var sizes = Object.keys(vpipD[name] || {});
                for (var s = 0; s < sizes.length; s++) {
                    var sz = sizes[s];
                    var vd = (vpipD[name] && vpipD[name][sz]) || [0, 0];
                    if (vd[1] < 10) continue;
                    var vpip = (vd[0] / vd[1]) * 100;

                    var pd = (pfrD[name] && pfrD[name][sz]) || [0, 0];
                    var pfr = pd[1] > 0 ? (pd[0] / pd[1]) * 100 : 0;

                    var ad = (afD[name] && afD[name][sz]) || [0, 0];
                    var af = (ad[0] + ad[1]) > 0 ? ad[0] / Math.max(ad[1], 1) : 0;

                    var fd = (fcD[name] && fcD[name][sz]) || [0, 0];
                    var fc = fd[1] > 0 ? (fd[0] / fd[1]) * 100 : 0;

                    var f3d = (f3D[name] && f3D[name][sz]) || [0, 0];
                    var f3 = f3d[1] > 0 ? (f3d[0] / f3d[1]) * 100 : 0;

                    var short = name.length > 8 ? name.substring(0, 8) + '..' : name;
                    short = short.replaceAll("__", " ");

                    // Exploitation logic
                    if (fc > 65 && fd[1] >= 5) {
                        tips.push('💰 <b>' + short + '</b>: Fold c-bet ' + fc.toFixed(0) + '% → BLUFF c-bet mạnh!');
                    } else if (vpip > 50 && vd[1] >= 10) {
                        tips.push('🎣 <b>' + short + '</b>: Cá to (VPIP ' + vpip.toFixed(0) + '%) → Value bet lớn, KHÔNG bluff');
                    } else if (f3 > 70 && f3d[1] >= 5) {
                        tips.push('🔫 <b>' + short + '</b>: Fold 3bet ' + f3.toFixed(0) + '% → 3-bet light thường xuyên');
                    } else if (vpip < 18 && pfr > 12) {
                        tips.push('🦈 <b>' + short + '</b>: TAG — cẩn thận khi raise, thường có bài thật');
                    } else if (af > 3.5) {
                        tips.push('⚔️ <b>' + short + '</b>: Rất hung hăng (AF ' + af.toFixed(1) + ') → Trap khi có bài mạnh');
                    } else if (af < 0.8 && ad[1] >= 5) {
                        tips.push('🐑 <b>' + short + '</b>: Passive (AF ' + af.toFixed(1) + ') → Bet khi raise = bài thật');
                    }
                    break;
                }
            }
        } catch (e) { }
        return tips;
    }

    create() {
        var existing = document.getElementById("pn-pot-odds");
        if (existing) existing.remove();
        var tableDiv = document.getElementsByClassName("table")[0];
        if (!tableDiv) return;
        var div = document.createElement("div");
        div.id = "pn-pot-odds";

        // Load saved position
        var savedPos = null;
        try { savedPos = JSON.parse(localStorage.getItem("pn-hud-pos")); } catch (e) { }

        var posStyle = "";
        if (savedPos && typeof savedPos.top === "number" && typeof savedPos.left === "number") {
            posStyle = "top:" + savedPos.top + "px;left:" + savedPos.left + "px;bottom:auto;transform:none";
        } else {
            posStyle = "bottom:13%;left:50%;transform:translateX(-50%)";
        }

        div.style.cssText = [
            "position:absolute",
            posStyle,
            "background:rgba(10,20,30,0.93)",
            "border:2px solid #0ea5e9",
            "border-radius:12px",
            "padding:0",
            "color:#e8e8e8",
            "font-family:Segoe UI,sans-serif",
            "font-size:13px",
            "z-index:9999",
            "pointer-events:auto",
            "min-width:210px",
            "max-width:300px",
            "text-align:center",
            "box-shadow:0 4px 20px rgba(0,0,0,0.7)",
            "line-height:1.5",
            "cursor:default",
            "user-select:none"
        ].join(";");
        tableDiv.appendChild(div);
        this.div = div;

        // --- Draggable logic ---
        var self = this;
        var isDragging = false, dragOffsetX = 0, dragOffsetY = 0;

        div.addEventListener("mousedown", function (e) {
            // Only drag from header area (first 28px)
            var rect = div.getBoundingClientRect();
            if (e.clientY - rect.top > 32) return;
            isDragging = true;
            dragOffsetX = e.clientX - rect.left;
            dragOffsetY = e.clientY - rect.top;
            div.style.cursor = "grabbing";
            e.preventDefault();
        });

        document.addEventListener("mousemove", function (e) {
            if (!isDragging) return;
            var parent = div.parentElement;
            if (!parent) return;
            var parentRect = parent.getBoundingClientRect();
            var newLeft = e.clientX - parentRect.left - dragOffsetX;
            var newTop = e.clientY - parentRect.top - dragOffsetY;
            // Clamp to parent bounds
            newLeft = Math.max(0, Math.min(newLeft, parentRect.width - div.offsetWidth));
            newTop = Math.max(0, Math.min(newTop, parentRect.height - div.offsetHeight));
            div.style.left = newLeft + "px";
            div.style.top = newTop + "px";
            div.style.bottom = "auto";
            div.style.transform = "none";
        });

        document.addEventListener("mouseup", function (e) {
            if (!isDragging) return;
            isDragging = false;
            div.style.cursor = "default";
            // Save position
            try {
                localStorage.setItem("pn-hud-pos", JSON.stringify({
                    top: parseInt(div.style.top, 10),
                    left: parseInt(div.style.left, 10)
                }));
            } catch (e) { }
        });
    }

    parseChips(text) {
        if (!text) return null;
        // Find the FIRST number in the string — avoids concat bug (e.g. "40\n40" → 4040)
        var m = text.trim().match(/[\d,]+\.?\d*/);
        if (!m) return null;
        return parseFloat(m[0].replace(/,/g, ""));
    }

    getFirstText(el) {
        // Return trimmed text of deepest single-text child to avoid duplicate-text concat
        if (!el) return "";
        var children = el.children;
        if (children.length === 1) return this.getFirstText(children[0]);
        return el.textContent || "";
    }

    getPot() {
        var selectors = [".table-pot-size", "[class*='pot-size']", "[class*='pot_size']", "[class*='total-pot']"];
        for (var i = 0; i < selectors.length; i++) {
            var el = document.querySelector(selectors[i]);
            if (el) return this.parseChips(this.getFirstText(el));
        }
        return null;
    }

    getCallAmount() {
        var buttons = document.querySelectorAll("button, [class*='action-button'], [class*='action_button']");
        for (var i = 0; i < buttons.length; i++) {
            // Use innerText (rendered text only) to avoid hidden duplicate nodes
            var txt = (buttons[i].innerText || buttons[i].textContent || "").trim().toLowerCase();
            if (txt.startsWith("call") && !txt.includes("all")) {
                // Strip the word "call" then grab the first number
                var numStr = txt.replace(/call\s*/i, "").replace(/[()]/g, "");
                var m = numStr.match(/[\d,]+\.?\d*/);
                if (m) return parseFloat(m[0].replace(/,/g, ""));
            }
        }
        return null;
    }

    getHoleCards() {
        // Cards in the you-player area
        var cards = [];
        var selectors = [
            ".you-player .card-container:not(.empty)",
            ".you-player [class*='card']:not([class*='empty'])",
            "[class*='player-you'] [class*='card']:not([class*='empty'])",
            "[class*='your-hand'] [class*='card']:not([class*='empty'])"
        ];
        for (var s = 0; s < selectors.length; s++) {
            var els = document.querySelectorAll(selectors[s]);
            els.forEach(function (el) {
                var txt = el.textContent.trim().replace(/\s+/g, "");
                if (txt && txt.length >= 2 && txt.length <= 3 && cards.length < 2) {
                    cards.push(txt);
                }
            });
            if (cards.length >= 2) break;
        }
        return cards.length >= 2 ? cards : null;
    }

    getBoardCards() {
        var cards = [];
        var selectors = [
            ".table-cards .card-container:not(.empty)",
            "[class*='table-card']:not([class*='empty'])",
            "[class*='board-card']:not([class*='empty'])",
            "[class*='community'] [class*='card']:not([class*='empty'])"
        ];
        for (var s = 0; s < selectors.length; s++) {
            var els = document.querySelectorAll(selectors[s]);
            els.forEach(function (el) {
                var txt = el.textContent.trim().replace(/\s+/g, "");
                if (txt && txt.length >= 2 && txt.length <= 3) cards.push(txt);
            });
            if (cards.length > 0) break;
        }
        return cards;
    }

    parseCard(str) {
        if (!str || str.length < 2) return null;
        var suitMap = { "♠": "s", "♥": "h", "♦": "d", "♣": "c", "s": "s", "h": "h", "d": "d", "c": "c" };
        var valueMap = {
            "A": 14, "K": 13, "Q": 12, "J": 11, "T": 10, "10": 10,
            "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9
        };
        var rawSuit = str.slice(-1);
        var rawVal = str.slice(0, -1).toUpperCase();
        var suit = suitMap[rawSuit];
        var val = valueMap[rawVal] || parseInt(rawVal, 10);
        if (!suit || !val) return null;
        return { value: val, suit: suit };
    }

    countOuts(hole, board) {
        if (hole.length < 2 || board.length < 3) return 0;
        var all = [...hole, ...board];
        var suitGroups = {}, valueGroups = {};
        all.forEach(function (c) {
            suitGroups[c.suit] = (suitGroups[c.suit] || 0) + 1;
            valueGroups[c.value] = (valueGroups[c.value] || 0) + 1;
        });
        var holeSuits = hole.map(function (c) { return c.suit; });
        var flushOuts = 0, straightOuts = 0, backdoorOuts = 0;

        // Flush draw: exactly 4 of same suit including at least 1 hole card
        for (var suit in suitGroups) {
            if (suitGroups[suit] === 4 && holeSuits.includes(suit)) {
                flushOuts = 9;
            }
            // Backdoor flush draw: 3 of same suit on flop (only applies on flop)
            if (board.length === 3 && suitGroups[suit] === 3 && holeSuits.includes(suit) && flushOuts === 0) {
                backdoorOuts += 1.5;
            }
        }

        // Straight draw — include Ace-low (wheel: A-2-3-4-5)
        var uniqueVals = [...new Set(all.map(function (c) { return c.value; }))].sort(function (a, b) { return a - b; });
        // Add low-Ace (1) if Ace (14) exists for wheel detection
        if (uniqueVals.includes(14) && !uniqueVals.includes(1)) {
            uniqueVals = [1].concat(uniqueVals);
        }

        for (var i = 0; i <= uniqueVals.length - 4; i++) {
            var w = uniqueVals.slice(i, i + 4);
            if (w.length < 4) continue;
            var span = w[3] - w[0];
            if (span === 3) { straightOuts = Math.max(straightOuts, 8); break; }  // OESD
            if (span === 4) { straightOuts = Math.max(straightOuts, 4); }          // Gutshot
        }

        // Backdoor straight draw: 3 cards within 4 range on flop
        if (board.length === 3 && straightOuts === 0) {
            for (var i = 0; i <= uniqueVals.length - 3; i++) {
                var w3 = uniqueVals.slice(i, i + 3);
                if (w3.length < 3) continue;
                var span3 = w3[2] - w3[0];
                if (span3 <= 4) { backdoorOuts += 1; break; }
            }
        }

        // Deduplicate overlapping outs (flush+straight draw combo)
        var totalOuts = flushOuts + straightOuts;
        if (flushOuts > 0 && straightOuts > 0) {
            totalOuts = flushOuts + straightOuts - 2; // roughly 2 outs overlap
        }
        // Add backdoor outs
        totalOuts += backdoorOuts;
        return Math.round(totalOuts);
    }

    evaluateMadeHand(hole, board) {
        var all = [...hole, ...board];
        var suitG = {}, valG = {};
        all.forEach(function (c) {
            suitG[c.suit] = (suitG[c.suit] || 0) + 1;
            valG[c.value] = (valG[c.value] || 0) + 1;
        });
        var counts = Object.values(valG).sort(function (a, b) { return b - a; });
        var suitCounts = Object.values(suitG).sort(function (a, b) { return b - a; });
        var isFlush = suitCounts[0] >= 5;

        var uVals = [...new Set(all.map(function (c) { return c.value; }))].sort(function (a, b) { return a - b; });
        // Add low-Ace for wheel straight (A-2-3-4-5)
        if (uVals.includes(14) && !uVals.includes(1)) {
            uVals = [1].concat(uVals);
        }
        var isStraight = false;
        for (var i = 0; i <= uVals.length - 5; i++) {
            var w = uVals.slice(i, i + 5);
            if (w[4] - w[0] === 4 && new Set(w).size === 5) { isStraight = true; break; }
        }

        // Straight flush / Royal flush
        if (isFlush && isStraight) return 97;
        // Quads
        if (counts[0] === 4) return 95;
        // Full house
        if (counts[0] === 3 && counts[1] >= 2) return 90;
        // Flush
        if (isFlush) return 84;
        // Straight
        if (isStraight) return 78;

        // --- For pairs/trips: check if hole cards contribute to the hand ---
        var holeVals = hole.map(function (c) { return c.value; });
        var boardValG = {};
        board.forEach(function (c) { boardValG[c.value] = (boardValG[c.value] || 0) + 1; });

        // Trips (set)
        if (counts[0] === 3) {
            // Check if hole pair makes the trips (pocket pair + board card = set → stronger)
            var isPocketSet = holeVals[0] === holeVals[1] && valG[holeVals[0]] === 3;
            return isPocketSet ? 78 : 68; // set vs trips on board
        }

        // Two pair
        if (counts[0] === 2 && counts[1] === 2) {
            var holePairVals = holeVals.filter(function (v) { return valG[v] >= 2; });
            // Both hole cards pairing with board = stronger two pair
            if (holePairVals.length === 2) return 70;  // two pair using both hole cards
            if (holePairVals.length === 1) {
                var pairVal = holePairVals[0];
                // Is it top pair? Compare with max board card
                var maxBoard = Math.max(...board.map(function (c) { return c.value; }));
                return pairVal >= maxBoard ? 65 : 60;
            }
            return 55; // board two pair — hole cards just playing
        }

        // One pair
        if (counts[0] === 2) {
            // Pocket pair
            if (holeVals[0] === holeVals[1]) {
                var ppVal = holeVals[0];
                var maxBoard = board.length > 0 ? Math.max(...board.map(function (c) { return c.value; })) : 0;
                if (ppVal > maxBoard) return 70;  // overpair
                return 60;                         // underpair
            }
            // Pair made with board
            var pairedHole = holeVals.find(function (v) { return valG[v] === 2; });
            if (pairedHole) {
                var boardVals = board.map(function (c) { return c.value; }).sort(function (a, b) { return b - a; });
                var kicker = holeVals.find(function (v) { return v !== pairedHole; }) || 0;
                if (pairedHole === boardVals[0]) return 65; // top pair
                if (pairedHole === boardVals[1]) return 58; // mid pair
                return 50;                                        // bottom pair
            }
            return 45; // board pair — minor boost
        }

        // High card — estimate from hole card strength
        var hv = holeVals.slice().sort(function (a, b) { return b - a; });
        var boardVals = board.map(function (c) { return c.value; }).sort(function (a, b) { return b - a; });
        var hasOvercard = hv.some(function (v) { return board.length > 0 && v > boardVals[0]; });
        if (hv[0] === 14 && hv[1] >= 13) return 42;
        if (hv[0] === 14 && hasOvercard) return 38;
        if (hv[0] === 14) return 33;
        if (hasOvercard) return 32;
        return 25;
    }

    estimateEquity(holeCards, boardCards) {
        var self = this;
        if (!holeCards || holeCards.length < 2) return null;

        var hole = holeCards.map(function (c) { return self.parseCard(c); }).filter(Boolean);
        var board = boardCards.map(function (c) { return self.parseCard(c); }).filter(Boolean);
        if (hole.length < 2) return null;

        // --------------- PRE-FLOP ---------------
        if (board.length === 0) {
            var v0 = hole[0].value, v1 = hole[1].value;
            var hi = Math.max(v0, v1), lo = Math.min(v0, v1);
            var isPair = v0 === v1;
            var isSuited = hole[0].suit === hole[1].suit;
            var gap = hi - lo;
            var s = isSuited ? "s" : "o";

            if (isPair) {
                if (hi === 14) return { eq: 85, label: "Pocket AA — Tay quái vật" };
                if (hi === 13) return { eq: 82, label: "Pocket KK — Cực mạnh" };
                if (hi === 12) return { eq: 80, label: "Pocket QQ — Rất mạnh" };
                if (hi === 11) return { eq: 77, label: "Pocket JJ" };
                if (hi === 10) return { eq: 75, label: "Pocket TT" };
                if (hi === 9) return { eq: 72, label: "Pocket 99" };
                if (hi >= 7) return { eq: 68, label: "Pocket pair lớn (" + hi + hi + ")" };
                if (hi >= 4) return { eq: 62, label: "Pocket pair nhỏ (" + hi + hi + ")" };
                return { eq: 55, label: "Pocket pair rất nhỏ (" + hi + hi + ")" };
            }
            // AK
            if (hi === 14 && lo === 13) return { eq: isSuited ? 67 : 65, label: "AK" + s + " — Bài rất mạnh" };
            // AQ, AJ
            if (hi === 14 && lo === 12) return { eq: isSuited ? 66 : 63, label: "AQ" + s };
            if (hi === 14 && lo === 11) return { eq: isSuited ? 64 : 61, label: "AJ" + s };
            // AT
            if (hi === 14 && lo === 10) return { eq: isSuited ? 62 : 59, label: "AT" + s };
            // Ace suited small
            if (hi === 14 && isSuited) return { eq: 57, label: "A" + lo + "s — Suited Ace" };
            // Ace offsuit
            if (hi === 14) return { eq: 53, label: "A" + lo + "o" };
            // KQ, KJ, KT
            if (hi === 13 && lo >= 10) return { eq: isSuited ? 60 : 57, label: "K" + (lo === 12 ? "Q" : lo === 11 ? "J" : "T") + s };
            // QJ, QT, JT
            if (hi >= 11 && lo >= 10 && gap <= 2) return { eq: isSuited ? 56 : 52, label: "Broadway " + s };
            // Suited connectors
            if (isSuited && gap === 1 && hi >= 6) return { eq: 52, label: "Suited connector (" + hi + "-" + lo + "s)" };
            if (isSuited && gap === 1) return { eq: 46, label: "Suited connector nhỏ" };
            // Suited one-gapper
            if (isSuited && gap === 2 && hi >= 7) return { eq: 48, label: "Suited gapper (" + hi + "-" + lo + "s)" };
            // Connectors offsuit
            if (gap === 1 && hi >= 8) return { eq: 46, label: "Connector (" + hi + "-" + lo + "o)" };
            if (gap === 1) return { eq: 42, label: "Connector nhỏ" };
            // Broadway cards
            if (hi >= 12 && lo >= 10) return { eq: 47, label: "Broadway" };
            // Suited random
            if (isSuited) return { eq: 40, label: "Suited yếu" };
            return { eq: 34, label: "Bài rác — nên bỏ" };
        }

        // --------------- POST-FLOP ---------------
        if (board.length >= 3) {
            var outs = this.countOuts(hole, board);
            var madeEquity = this.evaluateMadeHand(hole, board);
            var handLabel = this.getHandLabel(hole, board);

            var eq;
            if (outs > 0) {
                var toCome = board.length === 3 ? 2 : 1;
                var drawEquity = outs * (toCome === 2 ? 4 : 2);
                eq = Math.min(Math.max(drawEquity, madeEquity || 0), 99);
                // Annotate with draw type
                var drawLabel = this.getDrawLabel(outs);
                if (drawEquity > (madeEquity || 0)) {
                    handLabel = drawLabel;
                } else {
                    handLabel = handLabel + " + " + drawLabel;
                }
            } else {
                eq = madeEquity;
            }
            return { eq: eq, label: handLabel };
        }

        return null;
    }

    getHandLabel(hole, board) {
        var all = [...hole, ...board];
        var valG = {};
        all.forEach(function (c) { valG[c.value] = (valG[c.value] || 0) + 1; });
        var suitG = {};
        all.forEach(function (c) { suitG[c.suit] = (suitG[c.suit] || 0) + 1; });
        var counts = Object.values(valG).sort(function (a, b) { return b - a; });
        var isFlush = Object.values(suitG).some(function (v) { return v >= 5; });
        var uVals = [...new Set(all.map(function (c) { return c.value; }))].sort(function (a, b) { return a - b; });
        // Add low-Ace for wheel straight detection
        if (uVals.includes(14) && !uVals.includes(1)) {
            uVals = [1].concat(uVals);
        }
        var isStraight = false;
        for (var i = 0; i <= uVals.length - 5; i++) {
            var w = uVals.slice(i, i + 5);
            if (w[4] - w[0] === 4 && new Set(w).size === 5) { isStraight = true; break; }
        }
        if (isFlush && isStraight) return "Sảnh đồng chất (Straight Flush)";
        if (counts[0] === 4) return "Tứ quý (Quads)";
        if (counts[0] === 3 && counts[1] >= 2) return "Cù lũ (Full House)";
        if (isFlush) return "Thùng (Flush)";
        if (isStraight) return "Sảnh (Straight)";
        if (counts[0] === 3) {
            var hv = hole.map(function (c) { return c.value; });
            return hv[0] === hv[1] ? "Bộ ba (Set)" : "Ba lá (Trips)";
        }
        if (counts[0] === 2 && counts[1] === 2) return "Hai đôi (Two Pair)";
        if (counts[0] === 2) {
            var hv = hole.map(function (c) { return c.value; });
            var valG2 = {};
            all.forEach(function (c) { valG2[c.value] = (valG2[c.value] || 0) + 1; });
            if (hv[0] === hv[1]) return "Pocket pair";
            var paired = hv.find(function (v) { return valG2[v] === 2; });
            if (paired) {
                var boardVals = board.map(function (c) { return c.value; }).sort(function (a, b) { return b - a; });
                if (paired === boardVals[0]) return "Top pair";
                if (paired === boardVals[1]) return "Mid pair";
                return "Bottom pair";
            }
            return "Một đôi (Pair)";
        }
        return "Bài lẻ (High Card)";
    }

    getDrawLabel(outs) {
        if (outs >= 14) return "Chờ Thùng + Sảnh 2 đầu";
        if (outs >= 9) return "Chờ Thùng (Flush Draw)";
        if (outs >= 8) return "Chờ Sảnh 2 đầu (OESD)";
        if (outs >= 4) return "Chờ Sảnh 1 lá (Gutshot)";
        return "Đang chờ bài";
    }

    getOpponentTips(aggregatorObj) {
        if (!aggregatorObj || !aggregatorObj.stats) return '';
        var tips = [];
        try {
            var stats = aggregatorObj.stats;
            var you = aggregatorObj.you;
            // Find opponents with enough data
            var vpipData = stats["VPIP"] || {};
            var pfrData = stats["PFR"] || {};
            var afData = stats["AF"] || {};
            var players = Object.keys(vpipData);
            var opponentTips = [];

            for (var p = 0; p < players.length; p++) {
                var name = players[p];
                if (name === you) continue;
                // Get any table size data
                var sizes = Object.keys(vpipData[name] || {});
                for (var s = 0; s < sizes.length; s++) {
                    var sz = sizes[s];
                    var vd = vpipData[name] && vpipData[name][sz] ? vpipData[name][sz] : [0, 0];
                    if (vd[1] < 8) continue; // Need at least 8 hands
                    var vpip = (vd[0] / vd[1]) * 100;
                    var pd = pfrData[name] && pfrData[name][sz] ? pfrData[name][sz] : [0, 0];
                    var pfr = pd[1] > 0 ? (pd[0] / pd[1]) * 100 : 0;
                    var ad = afData[name] && afData[name][sz] ? afData[name][sz] : [0, 0];
                    var af = (ad[0] + ad[1]) > 0 ? ad[0] / Math.max(ad[1], 1) : 0;

                    var shortName = name.length > 10 ? name.substring(0, 10) + '..' : name;
                    shortName = shortName.replaceAll("__", " ");
                    var tip = '';
                    if (vpip > 55) tip = '🐟 <b>' + shortName + '</b>: Cá — chơi rất rộng (VPIP ' + vpip.toFixed(0) + '%)';
                    else if (vpip > 40) tip = '⚡ <b>' + shortName + '</b>: Chơi rộng (VPIP ' + vpip.toFixed(0) + '%)';
                    else if (vpip < 18 && pfr > 12) tip = '🦈 <b>' + shortName + '</b>: Cá mập — chặt + hung hăng';
                    else if (vpip < 20) tip = '🪨 <b>' + shortName + '</b>: Đá — chơi rất chặt';
                    if (tip) { opponentTips.push(tip); }
                    if (af > 3 && !tip) {
                        opponentTips.push('🔥 <b>' + shortName + '</b>: Rất hung hăng (AF ' + af.toFixed(1) + ')');
                    }
                    break; // one size per player
                }
                if (opponentTips.length >= 3) break; // Max 3 tips
            }
            return opponentTips;
        } catch (e) {
            return [];
        }
    }

    // Detect player position from stack lines
    detectPosition() {
        try {
            var seats = document.querySelectorAll('.table-player');
            if (!seats || seats.length === 0) return null;
            var dealerEl = document.querySelector('.dealer-button-ctn');
            if (!dealerEl) return null;
            var totalPlayers = seats.length;
            // Find your seat index and dealer index
            var mySeatIdx = -1, dealerIdx = -1;
            seats.forEach(function (s, i) {
                if (s.classList.contains('me-player')) mySeatIdx = i;
            });
            // Try to find dealer from button position
            var dealerParent = dealerEl.closest('.table-player');
            if (dealerParent) {
                seats.forEach(function (s, i) {
                    if (s === dealerParent) dealerIdx = i;
                });
            }
            if (mySeatIdx < 0 || dealerIdx < 0) return null;
            // Calculate relative position
            var relPos = (mySeatIdx - dealerIdx - 1 + totalPlayers) % totalPlayers;
            if (totalPlayers <= 3) {
                var names3 = ['SB', 'BB', 'BTN'];
                return names3[relPos] || 'BTN';
            }
            if (relPos === 0) return 'SB';
            if (relPos === 1) return 'BB';
            if (relPos === totalPlayers - 1) return 'BTN';
            if (relPos === totalPlayers - 2) return 'CO';
            if (relPos <= 2) return 'UTG';
            return 'MP';
        } catch (e) { return null; }
    }

    // Sound alert for strong hands
    playAlert(type) {
        try {
            var audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            var osc = audioCtx.createOscillator();
            var gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            gain.gain.value = 0.15;
            if (type === 'monster') {
                osc.frequency.value = 880; osc.type = 'sine';
                osc.start(); osc.stop(audioCtx.currentTime + 0.15);
                var osc2 = audioCtx.createOscillator();
                osc2.connect(gain); osc2.frequency.value = 1100; osc2.type = 'sine';
                osc2.start(audioCtx.currentTime + 0.18);
                osc2.stop(audioCtx.currentTime + 0.35);
            } else {
                osc.frequency.value = 660; osc.type = 'triangle';
                osc.start(); osc.stop(audioCtx.currentTime + 0.2);
            }
        } catch (e) { /* Audio not available */ }
    }

    // Position-aware pre-flop advice
    getPositionAdvice(position, equity) {
        if (!position || equity == null) return null;
        var pos = position;
        var tip = '';
        if (pos === 'BTN' || pos === 'CO') {
            if (equity >= 40) tip = '🎯 Vị trí tốt (' + pos + ') — có thể open rộng hơn';
            else if (equity >= 30) tip = '🎯 Vị trí ' + pos + ' — có thể limp/open nhẹ';
            else tip = '📍 ' + pos + ' — bài yếu, nên bỏ dù vị trí tốt';
        } else if (pos === 'SB') {
            if (equity >= 55) tip = '📍 SB — nên raise hoặc call';
            else tip = '📍 SB — vị trí bất lợi, cẩn thận';
        } else if (pos === 'BB') {
            if (equity >= 35) tip = '📍 BB — defend range, nên call';
            else tip = '📍 BB — bài yếu, consider fold';
        } else { // UTG, MP
            if (equity >= 55) tip = '📍 ' + pos + ' — bài đủ mạnh để open';
            else if (equity >= 45) tip = '📍 ' + pos + ' — cân nhắc, chơi chặt';
            else tip = '📍 ' + pos + ' — vị trí sớm + bài yếu = FOLD';
        }
        return tip;
    }

    // ========== GTO PRE-FLOP RANGE CHART ==========
    getGTORange(holeCards, position) {
        if (!holeCards || holeCards.length < 2 || !position) return null;
        var c1 = holeCards[0], c2 = holeCards[1];
        var v1 = Math.max(c1.value, c2.value), v2 = Math.min(c1.value, c2.value);
        var suited = c1.suit === c2.suit;
        var pair = v1 === v2;

        // GTO ranges by position (simplified but effective)
        // Tier 1: Always open from any position
        // Tier 2: Open from MP+
        // Tier 3: Open from CO+
        // Tier 4: Open from BTN+
        // Tier 5: Only call from blinds

        var tier = 5; // default fold
        if (pair) {
            if (v1 >= 10) tier = 1;       // TT+ always open
            else if (v1 >= 7) tier = 2;   // 77-99 from MP+
            else if (v1 >= 4) tier = 3;   // 44-66 from CO+
            else tier = 4;                // 22-33 from BTN+
        } else if (suited) {
            if (v1 === 14 && v2 >= 10) tier = 1;  // ATs+ always
            if (v1 === 14 && v2 >= 6) tier = 2;   // A6s+ from MP
            if (v1 === 14 && v2 >= 2) tier = 3;   // Axs from CO
            if (v1 === 13 && v2 >= 10) tier = 1;  // KTs+
            if (v1 === 13 && v2 >= 7) tier = 3;   // K7s+ from CO
            if (v1 === 12 && v2 >= 10) tier = 2;  // QTs+ from MP
            if (v1 === 12 && v2 >= 9) tier = 3;   // Q9s from CO
            if (v1 === 11 && v2 >= 10) tier = 2;  // JTs from MP
            // Suited connectors
            if (v1 - v2 === 1 && v2 >= 5) tier = Math.min(tier, 3); // 56s+ from CO
            if (v1 - v2 === 1 && v2 >= 3) tier = Math.min(tier, 4); // 34s+ from BTN
        } else {
            // Offsuit
            if (v1 === 14 && v2 === 13) tier = 1; // AKo always
            if (v1 === 14 && v2 >= 10) tier = Math.min(tier, 2); // ATo+ from MP
            if (v1 === 14 && v2 >= 7) tier = Math.min(tier, 3);  // A7o+ from CO
            if (v1 === 13 && v2 >= 10) tier = Math.min(tier, 2); // KTo+ from MP
            if (v1 === 13 && v2 >= 9) tier = Math.min(tier, 3);  // K9o+ from CO
            if (v1 === 12 && v2 >= 10) tier = Math.min(tier, 3); // QTo+ from CO
            if (v1 === 11 && v2 >= 10) tier = Math.min(tier, 3); // JTo from CO
        }

        // Position mapping
        var posRank = { 'UTG': 1, 'MP': 2, 'CO': 3, 'BTN': 4, 'SB': 3, 'BB': 5 };
        var myRank = posRank[position] || 3;

        var action, color;
        if (tier <= myRank) {
            if (tier <= 1) { action = '🟢 RAISE — Top range'; color = '#0ea5e9'; }
            else if (tier <= 2) { action = '🔵 OPEN — Tay mạnh'; color = '#0879b3'; }
            else { action = '🟡 OPEN — Vị trí cho phép'; color = '#f0c040'; }
        } else if (tier === myRank + 1 && position === 'BB') {
            action = '🟡 CALL — Defend BB'; color = '#f0c040';
        } else {
            action = '🔴 FOLD — Ngoài range ' + position; color = '#e74c3c';
        }

        return { action: action, color: color, tier: tier };
    }

    // ========== SESSION TRACKER ==========
    getSessionSummary() {
        try {
            if (typeof winRateTracker === 'undefined' || !winRateTracker.totalHands) return null;
            var total = winRateTracker.totalHands;
            var wins = winRateTracker.wins;
            var wr = total > 0 ? ((wins / total) * 100).toFixed(1) : 0;
            var handsPerHour = 0;
            if (winRateTracker._sessionStart) {
                var elapsed = (Date.now() - winRateTracker._sessionStart) / 3600000;
                if (elapsed > 0.01) handsPerHour = Math.round(total / elapsed);
            }
            return {
                total: total,
                wins: wins,
                winRate: wr,
                handsPerHour: handsPerHour
            };
        } catch (e) { return null; }
    }

    hide() {
        if (this.div) this.div.style.display = "none";
    }

    update() {
        try {
            var tableDiv = document.getElementsByClassName('table')[0];
            if (!tableDiv) { if (this.div) { this.div.remove(); this.div = null; } return; }
            if (!this.div || !document.body.contains(this.div)) { this.create(); }
            if (!this.div) return;

            var pot = this.getPot();
            var callAmount = this.getCallAmount();

            var hasWinData = (typeof winRateTracker !== 'undefined') &&
                winRateTracker.totalHands > 0;
            var holeCards = this.getHoleCards();
            var boardCards = this.getBoardCards();
            var equityResult = this.estimateEquity(holeCards, boardCards);
            var equity = equityResult ? equityResult.eq : null;
            var handLabel = equityResult ? equityResult.label : null;

            // Use Monte Carlo for post-flop (much more accurate)
            if (holeCards && holeCards.length === 2 && boardCards && boardCards.length >= 3) {
                var mcEquity = this.monteCarloEquity(holeCards, boardCards, 3000);
                if (mcEquity != null) {
                    equity = mcEquity;
                    // Keep the hand label from static estimation
                }
            }

            // Calculate EV
            var ev = this.calculateEV(equity, pot, callAmount);

            if (callAmount == null && pot == null && !hasWinData && equity == null) {
                this.hide(); return;
            }
            this.div.style.display = 'block';

            var potOdds = null;
            if (pot != null && callAmount != null) {
                potOdds = (callAmount / (pot + callAmount)) * 100;
            }

            // ===== BUILD HTML =====
            var html = '';
            var self = this;
            var minIcon = this.minimized ? '▼' : '▲';
            var minTitle = this.minimized ? 'Mở rộng' : 'Thu nhỏ';

            // --- DRAG HEADER ---
            html += '<div style="background:linear-gradient(135deg,#0c2d4d,#081d36);padding:6px 12px;border-radius:' + (this.minimized ? '10px' : '10px 10px 0 0') + ';cursor:grab;border-bottom:1px solid rgba(14,165,233,0.3);display:flex;align-items:center;justify-content:space-between">';
            html += '<span style="color:#38bdf8;font-weight:800;font-size:13px;letter-spacing:1px">\u{1F30A} Lu\u00e2nEm</span>';
            html += '<div style="display:flex;gap:8px;align-items:center">';
            html += '<span style="color:#5a8a7a;font-size:9px">⠿</span>';
            html += '<span id="pn-hud-toggle-btn" style="color:#8aabba;font-size:14px;cursor:pointer;line-height:1;padding:0 2px" title="' + minTitle + '">' + minIcon + '</span>';
            html += '</div></div>';

            if (!this.minimized) {
            // Content wrapper with padding
            html += '<div style="padding:8px 14px 10px 14px">';

            // --- HU TI\u1ec0N & CALL ---
            if (pot != null || callAmount != null) {
                html += '<div style="display:flex;justify-content:space-around;padding:4px 0;margin-bottom:4px">';
                if (pot != null) {
                    html += '<div style="text-align:center"><div style="font-size:10px;color:#8aabba">H\u0169 ti\u1ec1n</div><div style="font-size:15px;font-weight:700;color:#0ea5e9">' + pot + '</div></div>';
                }
                if (callAmount != null) {
                    html += '<div style="text-align:center"><div style="font-size:10px;color:#8aabba">C\u1ea7n theo</div><div style="font-size:15px;font-weight:700;color:#f0c040">' + callAmount + '</div></div>';
                }
                if (potOdds != null) {
                    var oddsColor = potOdds < 25 ? '#0ea5e9' : potOdds < 38 ? '#f0c040' : '#e74c3c';
                    html += '<div style="text-align:center"><div style="font-size:10px;color:#8aabba">T\u1ec9 l\u1ec7 c\u01b0\u1ee3c</div><div style="font-size:15px;font-weight:700;color:' + oddsColor + '">' + potOdds.toFixed(1) + '%</div></div>';
                }
                html += '</div>';
            }

            // --- EQUITY + LO\u1ea0I B\u00c0I (PROGRESS BAR) ---
            if (equity != null) {
                var eqBarColor = equity >= 70 ? '#0ea5e9' : equity >= 50 ? '#0879b3' : equity >= 35 ? '#f0c040' : '#e74c3c';
                var eqBg = equity >= 70 ? 'rgba(14,165,233,0.15)' : equity >= 50 ? 'rgba(8,121,179,0.1)' : equity >= 35 ? 'rgba(240,192,64,0.1)' : 'rgba(231,76,60,0.1)';

                html += '<div style="margin:5px 0;padding:6px 8px;background:' + eqBg + ';border-radius:7px;border:1px solid ' + eqBarColor + '30">';

                if (handLabel) {
                    html += '<div style="font-size:11px;color:#cde8d8;margin-bottom:4px">\u2663\u00a0<b>' + handLabel + '</b></div>';
                }

                html += '<div style="font-size:10px;color:#8aabba;margin-bottom:2px">T\u1ec9 l\u1ec7 th\u1eafng d\u1ef1 ki\u1ebfn</div>';
                html += '<div style="position:relative;height:18px;background:rgba(0,0,0,0.4);border-radius:9px;overflow:hidden">';
                html += '<div style="position:absolute;left:0;top:0;height:100%;width:' + Math.min(equity, 100) + '%;background:linear-gradient(90deg,' + eqBarColor + ',' + eqBarColor + 'cc);border-radius:9px;transition:width 0.3s"></div>';
                html += '<div style="position:absolute;width:100%;text-align:center;line-height:18px;font-size:11px;font-weight:700;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,0.5)">' + equity + '%</div>';
                html += '</div>';
                html += '</div>';

                // Position-aware advice (pre-flop only)
                var boardCards = this.getBoardCards();
                if (boardCards.length === 0) {
                    var position = this.detectPosition();
                    var posAdvice = this.getPositionAdvice(position, equity);
                    if (posAdvice) {
                        html += '<div style="margin:3px 0;font-size:10px;color:#7ecbf5;padding:3px 6px;background:rgba(14,165,233,0.1);border-radius:5px">' + posAdvice + '</div>';
                    }
                    // GTO Range indicator
                    var gtoResult = this.getGTORange(holeCards, position);
                    if (gtoResult) {
                        html += '<div style="margin:3px 0;font-size:11px;font-weight:700;color:' + gtoResult.color + ';padding:4px 8px;background:rgba(0,0,0,0.25);border-radius:5px;text-align:center;border:1px solid ' + gtoResult.color + '30">' + gtoResult.action + '</div>';
                    }

                    // Sound alert for monster hands
                    if (equity >= 80 && !this._lastAlertEquity) {
                        this.playAlert('monster');
                    } else if (equity >= 60 && equity < 80 && !this._lastAlertEquity) {
                        this.playAlert('good');
                    }
                    this._lastAlertEquity = equity;
                } else {
                    this._lastAlertEquity = null;
                }
            }

            // --- KHUYẾN NGHỊ CHÍNH ---
            if (equity != null && potOdds != null) {
                var shouldCall = equity >= potOdds;
                var margin = equity - potOdds;
                var recColor, recBg, recText, betTip;

                if (equity >= 80) {
                    recColor = '#9b59b6'; recBg = 'rgba(155,89,182,0.15)';
                    recText = '\u{1F525} ALL-IN!';
                    betTip = 'Bài cực mạnh — tố hết!';
                } else if (shouldCall && margin > 20) {
                    recColor = '#0ea5e9'; recBg = 'rgba(14,165,233,0.15)';
                    recText = '\u2714 NÊN TỐ (RAISE)';
                    var raiseAmt = pot ? (pot * 0.75).toFixed(0) : '?';
                    betTip = 'Gợi ý tố ~' + raiseAmt + ' (3/4 hũ tiền)';
                } else if (shouldCall && margin > 8) {
                    recColor = '#0879b3'; recBg = 'rgba(8,121,179,0.15)';
                    recText = '\u2714 NÊN THEO (CALL)';
                    betTip = 'Lợi thế tốt — theo an toàn';
                } else if (shouldCall) {
                    recColor = '#f0c040'; recBg = 'rgba(240,192,64,0.12)';
                    recText = '\u2192 THEO (CALL)';
                    betTip = 'Lợi thế mỏng — theo thận trọng';
                } else if (margin > -5) {
                    recColor = '#e67e22'; recBg = 'rgba(230,126,34,0.12)';
                    recText = '\u26a0 CÂN NHẮC BỎ';
                    betTip = 'Gần hòa vốn — bỏ nếu không có vị trí tốt';
                } else {
                    recColor = '#e74c3c'; recBg = 'rgba(231,76,60,0.15)';
                    recText = '\u2718 NÊN BỎ (FOLD)';
                    betTip = 'Bất lợi rõ ràng — bỏ bài';
                }
                var marginText = margin >= 0 ? '+' + margin.toFixed(1) + '% lợi thế' : margin.toFixed(1) + '% bất lợi';

                html += '<div style="margin-top:5px;padding:6px 8px;background:' + recBg + ';border-radius:8px;border:2px solid ' + recColor + '60;text-align:center">';
                html += '<div style="font-size:16px;font-weight:800;color:' + recColor + '">' + recText + '</div>';
                html += '<div style="font-size:10px;color:#8aabba;margin-top:3px">Equity <b style="color:#cde8d8">' + equity + '%</b> vs Odds <b style="color:#cde8d8">' + potOdds.toFixed(1) + '%</b> (' + marginText + ')</div>';
                if (betTip) {
                    html += '<div style="font-size:10px;color:#a8c8b8;margin-top:3px;font-style:italic">\u{1F4A1} ' + betTip + '</div>';
                }
                html += '</div>';
            } else if (equity != null) {
                var eqText, eqColor, betTip2;
                if (equity >= 80) { eqText = '\u{1F525} Tuyệt đối — ALL-IN!'; eqColor = '#9b59b6'; betTip2 = 'Tay bài quái vật — tố hết!'; }
                else if (equity >= 65) { eqText = '\u2714 Rất mạnh — Nên tố (Raise)'; eqColor = '#0ea5e9'; betTip2 = 'Gợi ý tố 2/3 đến full hũ tiền'; }
                else if (equity >= 50) { eqText = '\u26a1 Khá mạnh — Nên theo (Call)'; eqColor = '#0879b3'; betTip2 = 'Chơi chắc, tránh tố quá lớn'; }
                else if (equity >= 35) { eqText = '\u2192 Tạm ổn — Theo hoặc check'; eqColor = '#f0c040'; betTip2 = 'Kiểm soát pot — check hoặc call nhỏ'; }
                else if (equity >= 25) { eqText = '\u{1F6A9} Bài yếu — Cẩn thận'; eqColor = '#e67e22'; betTip2 = 'Chỉ theo nếu giá rẻ'; }
                else { eqText = '\u26a0 Bài rác — Nên bỏ (Fold)'; eqColor = '#e74c3c'; betTip2 = 'Đừng lãng phí chip'; }

                html += '<div style="margin-top:5px;padding:5px 8px;background:rgba(0,0,0,0.35);border-radius:7px;border-left:3px solid ' + eqColor + ';text-align:center">';
                html += '<div style="font-size:13px;font-weight:700;color:' + eqColor + '">' + eqText + '</div>';
                html += '<div style="font-size:10px;color:#a8c8b8;margin-top:2px;font-style:italic">\u{1F4A1} ' + betTip2 + '</div>';
                html += '</div>';
            }

            // --- EV (Expected Value) ---
            if (ev != null) {
                var evColor = ev > 0 ? '#0ea5e9' : ev === 0 ? '#f0c040' : '#e74c3c';
                var evIcon = ev > 0 ? '📈' : ev === 0 ? '➡️' : '📉';
                var evText = ev > 0 ? '+' + ev : '' + ev;
                html += '<div style="margin-top:4px;padding:4px 8px;background:rgba(0,0,0,0.3);border-radius:6px;display:flex;align-items:center;justify-content:space-between">';
                html += '<span style="font-size:10px;color:#8aabba">EV nếu call:</span>';
                html += '<span style="font-size:13px;font-weight:800;color:' + evColor + '">' + evIcon + ' ' + evText + ' chip</span>';
                html += '</div>';
            }

            // --- CẢNH BÁO TILT ---
            var tilt = this.getTiltWarning();
            if (tilt) {
                html += '<div style="margin-top:5px;padding:6px 8px;background:rgba(231,76,60,0.15);border-radius:8px;border:2px solid ' + tilt.color + '50;text-align:center;animation:pulse 2s infinite">';
                html += '<div style="font-size:12px;font-weight:700;color:' + tilt.color + '">' + tilt.text + '</div>';
                html += '</div>';
            }

            // --- TỈ LỆ THẮNG LỊCH SỬ ---
            if (hasWinData) {
                var wr = winRateTracker.getWinRate();
                var wrR = winRateTracker.getRecentWinRate();
                var pred = winRateTracker.getPrediction();
                var streak = winRateTracker.streak;
                var total = winRateTracker.totalHands;
                var wrFloat = parseFloat(wr) || 0;
                var wrColor = wrFloat >= 50 ? '#0ea5e9' : wrFloat >= 38 ? '#f0c040' : '#e74c3c';

                html += '<div style="margin-top:6px;padding:6px 8px;background:rgba(0,0,0,0.3);border-radius:7px;border-top:1px solid rgba(14,165,233,0.2)">';
                html += '<div style="color:#f0c040;font-size:11px;font-weight:700;margin-bottom:5px">\u{1F4CA}\u00a0TỈ LỆ THẮNG</div>';

                if (wr !== null) {
                    html += '<div style="display:flex;align-items:center;margin-bottom:3px">';
                    html += '<span style="font-size:10px;color:#8aabba;width:35px">Tổng</span>';
                    html += '<div style="flex:1;height:14px;background:rgba(0,0,0,0.4);border-radius:7px;overflow:hidden;margin:0 6px">';
                    html += '<div style="height:100%;width:' + Math.min(wrFloat, 100) + '%;background:' + wrColor + ';border-radius:7px"></div>';
                    html += '</div>';
                    html += '<span style="font-size:11px;font-weight:700;color:' + wrColor + ';min-width:40px;text-align:right">' + wr + '%</span>';
                    html += '</div>';
                    html += '<div style="text-align:right;font-size:9px;color:#6a8a7a;margin-bottom:3px">' + winRateTracker.winCount + ' thắng / ' + total + ' ván</div>';
                }

                if (wrR !== null) {
                    var wrRFloat = parseFloat(wrR) || 0;
                    var wrRColor = wrRFloat >= 50 ? '#0ea5e9' : wrRFloat >= 38 ? '#f0c040' : '#e74c3c';
                    html += '<div style="display:flex;align-items:center;margin-bottom:3px">';
                    html += '<span style="font-size:10px;color:#8aabba;width:35px">Gần</span>';
                    html += '<div style="flex:1;height:14px;background:rgba(0,0,0,0.4);border-radius:7px;overflow:hidden;margin:0 6px">';
                    html += '<div style="height:100%;width:' + Math.min(wrRFloat, 100) + '%;background:' + wrRColor + ';border-radius:7px"></div>';
                    html += '</div>';
                    html += '<span style="font-size:11px;font-weight:700;color:' + wrRColor + ';min-width:40px;text-align:right">' + wrR + '%</span>';
                    html += '</div>';
                }

                if (streak !== 0) {
                    var streakColor = streak > 0 ? '#0ea5e9' : '#e74c3c';
                    var streakIcon = streak > 0 ? '\u{1F525}' : '\u{1F622}';
                    var streakText = streak > 0
                        ? 'Thắng ' + streak + ' ván liền'
                        : 'Thua ' + Math.abs(streak) + ' ván liền';
                    html += '<div style="margin:3px 0;font-size:10px;color:' + streakColor + '">' + streakIcon + ' ' + streakText + '</div>';
                }

                if (pred) {
                    html += '<div style="margin-top:4px;padding:4px 6px;background:rgba(0,0,0,0.3);border-radius:5px;font-size:11px;color:' + pred.color + ';text-align:center">' + pred.icon + '\u00a0' + pred.text + '</div>';
                }
                html += '</div>';
            }

            // --- KHAI THÁC ĐỐI THỦ ---
            if (typeof aggregator !== 'undefined') {
                var exploitTips = this.getExploitTips(aggregator);
                if (exploitTips && exploitTips.length > 0) {
                    html += '<div style="margin-top:6px;padding:5px 8px;background:rgba(14,165,233,0.08);border-radius:7px;border-top:1px solid rgba(14,165,233,0.2)">';
                    html += '<div style="color:#38bdf8;font-size:10px;font-weight:700;margin-bottom:4px">\u{1F3AF} KHAI THÁC ĐỐI THỦ</div>';
                    for (var t = 0; t < exploitTips.length; t++) {
                        html += '<div style="font-size:10px;color:#b0d8f0;margin-bottom:2px;line-height:1.4">' + exploitTips[t] + '</div>';
                    }
                    html += '</div>';
                }
            }

            // Close content wrapper
            html += '</div>';
            } // end if (!this.minimized)

            this.div.innerHTML = html;

            // Attach toggle button handler
            var toggleBtn = document.getElementById('pn-hud-toggle-btn');
            if (toggleBtn) {
                toggleBtn.addEventListener('click', function (e) {
                    e.stopPropagation();
                    self.minimized = !self.minimized;
                    try { localStorage.setItem("pn-hud-min", self.minimized ? "1" : "0"); } catch (ex) { }
                    self.update();
                });
            }

        } catch (e) {
            console.error('[PokerHUD] Lỗi cập nhật widget:', e);
        }
    }
}

function arraysEqual(a, b) { //https://stackoverflow.com/questions/3115982/how-to-check-if-two-arrays-are-equal-with-javascript
    if (a === b) return true;
    if (a == null || b == null) return false;
    if (a.length !== b.length) return false;

    // If you don't care about the order of the elements inside
    // the array, you should sort both arrays here.
    // Please note that calling sort on an array will modify that array.
    // you might want to clone your array first.

    for (var i = 0; i < a.length; ++i) {
        if (a[i] !== b[i]) return false;
    }
    return true;
}

function sleep(ms) { //https://www.sitepoint.com/delay-sleep-pause-wait/
    return new Promise(resolve => setTimeout(resolve, ms));
}

var aggregator = new Aggregator();
getStats(aggregator); //gets stats from memory

var settings = new Settings();

//https://html.com/javascript/popup-windows
function popup(mylink, windowname) {
    if (!window.focus) return true;
    let popupURL = chrome.runtime.getURL(mylink)
    window.open(popupURL, windowname, 'width=400,height=200,scrollbars=yes');
    return false;
}

chrome.runtime.onMessage.addListener(
    function (request, sender, sendResponse) {
        if (request.command == "updateStats2") { //updateStats2 is from background.js to content.js wheras updateStats is from popup.js to background.js
            settings.statsToShow = request.stats;
            sendResponse({ "confirmation": "success" });
        }
        if (request.command == "record2") { //updateStats2 is from background.js to content.js wheras updateStats is from popup.js to background.js
            settings.record = request.state;
            sendResponse({ "confirmation": "success" });
        }
        if (request.command == "restore") {
            console.log("restore");
            console.log(request.stats);
            aggregator.stats = JSON.parse(request.stats);
            console.log(aggregator.stats);
            aggregator.storeStats();
            sendResponse({ "confirmation": "success" });
        }
        if (request.command == "assimilate") {
            console.log("assimilate");
            aggregator.assimilate(JSON.parse(request.stats));
            aggregator.storeStats();
            sendResponse({ "confirmation": "success" });
        }
        if (request.command == "cleared") {
            var confirm = window.confirm("Bạn có chắc muốn xóa toàn bộ dữ liệu thống kê? Dữ liệu sẽ không thể khôi phục nếu chưa sao lưu.");
            if (confirm == true) {
                chrome.storage.local.set({ 'stats': {} }, function (data) {
                    console.log("success");
                });

                console.log("cleared");
                getStats(aggregator);
                sendResponse({ "confirmation": "success" });
            }
        }
        if (request.command == "popupDonation") {
            popup("donatePopup.html", "test")
            sendResponse({ "confirmation": "success" });
        }
        if (request.command == "clearedHistory") {
            var confirm = window.confirm("Bạn có chắc muốn xóa lịch sử ván bài? Dữ liệu sẽ không thể khôi phục.");
            if (confirm == true) {
                /* chrome.storage.local.set({'handNumber':0}, function(data) { 
                    console.log("success");
                }); */
                chrome.storage.local.set({ 'hands': [] }, function (data) {
                    console.log("success");
                });
            }
            sendResponse({ "confirmation": "success" });
        }
        /*if(request.command == "serverUpdate"){
            console.log("server!");
            aggregator.stats = request.stats;
            console.log(aggregator.stats);
            sendResponse({"confirmation": "success"});
        }*/
    }
);

var builder = new HandBuilder(aggregator, settings);
var hud = new HUD(aggregator, settings, builder);
var scraper = new LogScraper();
var potOddsWidget = new PotOddsWidget();
var winRateTracker = new WinRateTracker();
// Nạp và phân tích lịch sử ván bài ngay khi khởi động
winRateTracker.loadAndAnalyze();

function tester() {
    scraper.getLog();
    sleep(500).then(() => { tester(); });
}

//tester();

//execute();
//sleep(1000).then(() => { tester(0); })

//"https://donkhouse.com/group/*/*"
//file:///C:/Users/ethan/OneDrive/Documents/code/chromeExtensions/test/index.txt
