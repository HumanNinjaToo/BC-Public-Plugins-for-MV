/*:
 * @plugindesc v1.1 Separate map leader
 * @author HumanNinjaToo
 *
 * @param Hide Followers
 * @type boolean
 * @on Yes
 * @off No
 * @default true
 * @desc Hide caterpillar followers on the map.
 *
 * @help
 * Controls which actor/sprite is drawn as the player on the map.
 * $gameParty.leader() is not touched, so battle order is unaffected.
 *
 * Script calls:
 *   $gamePlayer.setMapLeaderActor(id)        actor can be outside the party
 *   $gamePlayer.clearMapLeaderActor()
 *   $gamePlayer.mapLeaderActor()             Game_Actor or null
 *
 *   $gamePlayer.setMapLeaderSprite(name, index)
 *       name = file in img/characters, no ".png". Use index 0 for "$" files.
 *   $gamePlayer.clearMapLeaderSprite()
 *
 *   $gamePlayer.setMapLeader(id, name, index)   name/index are optional
 *   $gamePlayer.resetMapLeader()                clears actor and sprite
 *
 * Plugin commands:
 *   MapLeader Actor 1
 *   MapLeader ClearActor
 *   MapLeader Sprite Actor1 3
 *   MapLeader ClearSprite
 *   MapLeader Reset
 *
 * Changlog:
 * 1.1 - Added help description and cleaned up some redundant validation.
 * 1.0 - A wild plugin appeared!
 *        (ง •̀_•́)ง
 */

(function() {
    'use strict';

    var params = PluginManager.parameters('HN_MapLeader');
    var hideFollowers = params['Hide Followers'] !== 'false';

    var _System_initialize = Game_System.prototype.initialize;
    Game_System.prototype.initialize = function() {
        _System_initialize.call(this);
        this._mapLeaderId = 0;
        this._mapLeaderSprite = null;
    };

    Game_Player.prototype.mapLeaderActor = function() {
        return $gameActors.actor($gameSystem._mapLeaderId) ||
            $gameParty.members()[0] || null;
    };

    Game_Player.prototype.setMapLeaderActor = function(id) {
        id = Math.floor(Number(id));
        if (!id) return this.clearMapLeaderActor();
        if (!$gameActors.actor(id)) {
            console.warn('HN_MapLeader: no actor with ID ' + id);
            return;
        }
        $gameSystem._mapLeaderId = id;
        this.refresh();
    };

    Game_Player.prototype.clearMapLeaderActor = function() {
        $gameSystem._mapLeaderId = 0;
        this.refresh();
    };

    Game_Player.prototype.setMapLeaderSprite = function(name, index) {
        $gameSystem._mapLeaderSprite = [String(name), Number(index) || 0];
        this.refresh();
    };

    Game_Player.prototype.clearMapLeaderSprite = function() {
        $gameSystem._mapLeaderSprite = null;
        this.refresh();
    };

    Game_Player.prototype.setMapLeader = function(id, name, index) {
        if (id && $gameActors.actor(id)) {
            $gameSystem._mapLeaderId = Math.floor(id);
        }
        if (name) {
            $gameSystem._mapLeaderSprite = [String(name), Number(index) || 0];
        }
        this.refresh();
    };

    Game_Player.prototype.resetMapLeader = function() {
        $gameSystem._mapLeaderId = 0;
        $gameSystem._mapLeaderSprite = null;
        this.refresh();
    };

    Game_Player.prototype.refresh = function() {
        var sprite = $gameSystem._mapLeaderSprite;
        var actor = this.mapLeaderActor();
        if (sprite) {
            this.setImage(sprite[0], sprite[1]);
        } else if (actor) {
            this.setImage(actor.characterName(), actor.characterIndex());
        } else {
            this.setImage('', 0);
        }
        this._followers.refresh();
    };

    if (hideFollowers) {
        Game_Followers.prototype.isVisible = function() {
            return false;
        };
    }

    var _Interpreter_pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function(command, args) {
        _Interpreter_pluginCommand.call(this, command, args);
        if (command.toLowerCase() !== 'mapleader') return;

        switch (args[0].toLowerCase()) {
        case 'actor':       $gamePlayer.setMapLeaderActor(args[1]); break;
        case 'clearactor':  $gamePlayer.clearMapLeaderActor(); break;
        case 'sprite':      $gamePlayer.setMapLeaderSprite(args[1], args[2]); break;
        case 'clearsprite': $gamePlayer.clearMapLeaderSprite(); break;
        case 'reset':       $gamePlayer.resetMapLeader(); break;
        }
    };

})();
