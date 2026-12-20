'use strict';

const i18n = require('../../../utils/i18n');
const lang = 'vi';

const {
  SlashCommandBuilder,
  EmbedBuilder,
  AttachmentBuilder
} = require('discord.js');
const axios = require('axios');
const DICT = {
  'enabled': i18n.get(lang, "viethoa.viethoa_255"),
  'disabled': i18n.get(lang, "viethoa.viethoa_256"),
  'true': i18n.get(lang, "viethoa.viethoa_257"),
  'false': i18n.get(lang, "viethoa.viethoa_258"),
  'none': i18n.get(lang, "viethoa.viethoa_259"),
  'default': i18n.get(lang, "viethoa.viethoa_260"),
  'message': i18n.get(lang, "viethoa.viethoa_261"),
  'messages': i18n.get(lang, "viethoa.viethoa_262"),
  'player': i18n.get(lang, "viethoa.viethoa_263"),
  'players': i18n.get(lang, "viethoa.viethoa_264"),
  'server': i18n.get(lang, "viethoa.viethoa_265"),
  'world': i18n.get(lang, "viethoa.viethoa_266"),
  'worlds': i18n.get(lang, "viethoa.viethoa_267"),
  'name': i18n.get(lang, "viethoa.viethoa_268"),
  'description': i18n.get(lang, "viethoa.viethoa_269"),
  'permission': i18n.get(lang, "viethoa.viethoa_270"),
  'permissions': i18n.get(lang, "viethoa.viethoa_271"),
  'command': i18n.get(lang, "viethoa.viethoa_272"),
  'commands': i18n.get(lang, "viethoa.viethoa_273"),
  'prefix': i18n.get(lang, "viethoa.viethoa_274"),
  'version': i18n.get(lang, "viethoa.viethoa_275"),
  'author': i18n.get(lang, "viethoa.viethoa_276"),
  'database': i18n.get(lang, "viethoa.viethoa_277"),
  'config': i18n.get(lang, "viethoa.viethoa_278"),
  'configuration': i18n.get(lang, "viethoa.viethoa_279"),
  'settings': i18n.get(lang, "viethoa.viethoa_280"),
  'options': i18n.get(lang, "viethoa.viethoa_281"),
  'debug': i18n.get(lang, "viethoa.viethoa_282"),
  'language': i18n.get(lang, "viethoa.viethoa_283"),
  'locale': i18n.get(lang, "viethoa.viethoa_284"),
  'color': i18n.get(lang, "viethoa.viethoa_285"),
  'warning': i18n.get(lang, "viethoa.viethoa_286"),
  'error': i18n.get(lang, "viethoa.viethoa_287"),
  'success': i18n.get(lang, "viethoa.viethoa_288"),
  'loading': i18n.get(lang, "viethoa.viethoa_289"),
  'saving': i18n.get(lang, "viethoa.viethoa_290"),
  'saved': i18n.get(lang, "viethoa.viethoa_291"),
  'cooldown': i18n.get(lang, "viethoa.viethoa_292"),
  'delay': i18n.get(lang, "viethoa.viethoa_293"),
  'timeout': i18n.get(lang, "viethoa.viethoa_294"),
  'ban': i18n.get(lang, "viethoa.viethoa_295"),
  'banned': i18n.get(lang, "viethoa.viethoa_296"),
  'kick': i18n.get(lang, "viethoa.viethoa_297"),
  'mute': i18n.get(lang, "viethoa.viethoa_298"),
  'warn': i18n.get(lang, "viethoa.viethoa_299"),
  'unban': i18n.get(lang, "viethoa.viethoa_300"),
  'unmute': i18n.get(lang, "viethoa.viethoa_301"),
  'teleport': i18n.get(lang, "viethoa.viethoa_302"),
  'spawn': i18n.get(lang, "viethoa.viethoa_303"),
  'home': i18n.get(lang, "viethoa.viethoa_304"),
  'health': i18n.get(lang, "viethoa.viethoa_305"),
  'damage': i18n.get(lang, "viethoa.viethoa_306"),
  'hunger': i18n.get(lang, "viethoa.viethoa_307"),
  'experience': i18n.get(lang, "viethoa.viethoa_308"),
  'level': i18n.get(lang, "viethoa.viethoa_309"),
  'rank': i18n.get(lang, "viethoa.viethoa_310"),
  'score': i18n.get(lang, "viethoa.viethoa_311"),
  'item': i18n.get(lang, "viethoa.viethoa_312"),
  'items': i18n.get(lang, "viethoa.viethoa_313"),
  'inventory': i18n.get(lang, "viethoa.viethoa_314"),
  'chest': i18n.get(lang, "viethoa.viethoa_315"),
  'block': i18n.get(lang, "viethoa.viethoa_316"),
  'blocks': i18n.get(lang, "viethoa.viethoa_317"),
  'money': i18n.get(lang, "viethoa.viethoa_318"),
  'balance': i18n.get(lang, "viethoa.viethoa_319"),
  'economy': i18n.get(lang, "viethoa.viethoa_320"),
  'shop': i18n.get(lang, "viethoa.viethoa_321"),
  'price': i18n.get(lang, "viethoa.viethoa_322"),
  'cost': i18n.get(lang, "viethoa.viethoa_323"),
  'buy': 'mua',
  'sell': i18n.get(lang, "viethoa.viethoa_324"),
  'join': 'tham gia',
  'leave': i18n.get(lang, "viethoa.viethoa_325"),
  'quit': i18n.get(lang, "viethoa.viethoa_326"),
  'welcome': i18n.get(lang, "viethoa.viethoa_327"),
  'goodbye': i18n.get(lang, "viethoa.viethoa_328"),
  'chat': i18n.get(lang, "viethoa.viethoa_329"),
  'broadcast': i18n.get(lang, "viethoa.viethoa_330"),
  'announce': i18n.get(lang, "viethoa.viethoa_331"),
  'title': i18n.get(lang, "viethoa.viethoa_332"),
  'header': i18n.get(lang, "viethoa.viethoa_333"),
  'footer': i18n.get(lang, "viethoa.viethoa_334"),
  'enable': i18n.get(lang, "viethoa.viethoa_335"),
  'disable': i18n.get(lang, "viethoa.viethoa_336"),
  'toggle': i18n.get(lang, "viethoa.viethoa_337"),
  'reload': i18n.get(lang, "viethoa.viethoa_338"),
  'restart': i18n.get(lang, "viethoa.viethoa_339"),
  'stop': i18n.get(lang, "viethoa.viethoa_340"),
  'start': i18n.get(lang, "viethoa.viethoa_341"),
  'backup': i18n.get(lang, "viethoa.viethoa_342"),
  'restore': i18n.get(lang, "viethoa.viethoa_343"),
  'whitelist': i18n.get(lang, "viethoa.viethoa_344"),
  'blacklist': i18n.get(lang, "viethoa.viethoa_345"),
  'admin': i18n.get(lang, "viethoa.viethoa_346"),
  'moderator': i18n.get(lang, "viethoa.viethoa_347"),
  'owner': i18n.get(lang, "viethoa.viethoa_348"),
  'group': i18n.get(lang, "viethoa.viethoa_349"),
  'groups': i18n.get(lang, "viethoa.viethoa_350"),
  'team': i18n.get(lang, "viethoa.viethoa_351"),
  'max': i18n.get(lang, "viethoa.viethoa_352"),
  'min': i18n.get(lang, "viethoa.viethoa_353"),
  'limit': i18n.get(lang, "viethoa.viethoa_354"),
  'interval': i18n.get(lang, "viethoa.viethoa_355"),
  'duration': i18n.get(lang, "viethoa.viethoa_356"),
  'amount': i18n.get(lang, "viethoa.viethoa_357"),
  'count': i18n.get(lang, "viethoa.viethoa_358"),
  'total': i18n.get(lang, "viethoa.viethoa_359"),
  'radius': i18n.get(lang, "viethoa.viethoa_360"),
  'range': i18n.get(lang, "viethoa.viethoa_361"),
  'distance': i18n.get(lang, "viethoa.viethoa_362"),
  'type': i18n.get(lang, "viethoa.viethoa_363"),
  'mode': i18n.get(lang, "viethoa.viethoa_364"),
  'format': i18n.get(lang, "viethoa.viethoa_365"),
  'file': i18n.get(lang, "viethoa.viethoa_366"),
  'path': i18n.get(lang, "viethoa.viethoa_367"),
  'folder': i18n.get(lang, "viethoa.viethoa_368"),
  'directory': i18n.get(lang, "viethoa.viethoa_369"),
  'port': i18n.get(lang, "viethoa.viethoa_370"),
  'host': i18n.get(lang, "viethoa.viethoa_371"),
  'address': i18n.get(lang, "viethoa.viethoa_372"),
  'password': i18n.get(lang, "viethoa.viethoa_373"),
  'username': i18n.get(lang, "viethoa.viethoa_374"),
  'token': i18n.get(lang, "viethoa.viethoa_375"),
  'update': i18n.get(lang, "viethoa.viethoa_376"),
  'check': i18n.get(lang, "viethoa.viethoa_377"),
  'notify': i18n.get(lang, "viethoa.viethoa_378"),
  'log': i18n.get(lang, "viethoa.viethoa_379"),
  'logging': i18n.get(lang, "viethoa.viethoa_380"),
  'enchantment': i18n.get(lang, "viethoa.viethoa_381"),
  'enchantments': i18n.get(lang, "viethoa.viethoa_382"),
  'potion': i18n.get(lang, "viethoa.viethoa_383"),
  'armor': i18n.get(lang, "viethoa.viethoa_384"),
  'sword': i18n.get(lang, "viethoa.viethoa_385"),
  'bow': 'cung',
  'arrow': i18n.get(lang, "viethoa.viethoa_386"),
  'shield': i18n.get(lang, "viethoa.viethoa_387"),
  'helmet': i18n.get(lang, "viethoa.viethoa_388"),
  'chestplate': i18n.get(lang, "viethoa.viethoa_389"),
  'leggings': i18n.get(lang, "viethoa.viethoa_390"),
  'boots': i18n.get(lang, "viethoa.viethoa_391"),
  'diamond': i18n.get(lang, "viethoa.viethoa_392"),
  'gold': i18n.get(lang, "viethoa.viethoa_393"),
  'iron': i18n.get(lang, "viethoa.viethoa_394"),
  'stone': i18n.get(lang, "viethoa.viethoa_395"),
  'wood': i18n.get(lang, "viethoa.viethoa_396"),
  'netherite': 'netherite',
  'emerald': i18n.get(lang, "viethoa.viethoa_397"),
  'lapis': 'lapis',
  'crafting': i18n.get(lang, "viethoa.viethoa_398"),
  'smelting': 'nung',
  'brewing': i18n.get(lang, "viethoa.viethoa_399"),
  'enchanting': i18n.get(lang, "viethoa.viethoa_400"),
  'mining': i18n.get(lang, "viethoa.viethoa_401"),
  'fishing': i18n.get(lang, "viethoa.viethoa_402"),
  'farming': i18n.get(lang, "viethoa.viethoa_403"),
  'trading': i18n.get(lang, "viethoa.viethoa_404"),
  'survival': i18n.get(lang, "viethoa.viethoa_405"),
  'creative': i18n.get(lang, "viethoa.viethoa_406"),
  'adventure': i18n.get(lang, "viethoa.viethoa_407"),
  'spectator': i18n.get(lang, "viethoa.viethoa_408"),
  'difficulty': i18n.get(lang, "viethoa.viethoa_409"),
  'easy': i18n.get(lang, "viethoa.viethoa_410"),
  'normal': i18n.get(lang, "viethoa.viethoa_411"),
  'hard': i18n.get(lang, "viethoa.viethoa_412"),
  'peaceful': i18n.get(lang, "viethoa.viethoa_413"),
  'nether': i18n.get(lang, "viethoa.viethoa_414"),
  'end': 'the end',
  'overworld': i18n.get(lang, "viethoa.viethoa_415"),
  'biome': i18n.get(lang, "viethoa.viethoa_416"),
  'village': i18n.get(lang, "viethoa.viethoa_417"),
  'dungeon': i18n.get(lang, "viethoa.viethoa_418"),
  'stronghold': i18n.get(lang, "viethoa.viethoa_419"),
  'mob': i18n.get(lang, "viethoa.viethoa_420"),
  'hostile': i18n.get(lang, "viethoa.viethoa_421"),
  'passive': i18n.get(lang, "viethoa.viethoa_422"),
  'neutral': i18n.get(lang, "viethoa.viethoa_423"),
  'zombie': i18n.get(lang, "viethoa.viethoa_424"),
  'skeleton': i18n.get(lang, "viethoa.viethoa_425"),
  'creeper': 'creeper',
  'spider': i18n.get(lang, "viethoa.viethoa_426"),
  'enderman': 'enderman',
  'blaze': 'blaze',
  'ghast': 'ghast',
  'wither': 'wither',
  'dragon': i18n.get(lang, "viethoa.viethoa_427"),
  'boss': i18n.get(lang, "viethoa.viethoa_428"),
  'redstone': i18n.get(lang, "viethoa.viethoa_429"),
  'piston': 'piston',
  'lever': i18n.get(lang, "viethoa.viethoa_430"),
  'button': i18n.get(lang, "viethoa.viethoa_431"),
  'door': i18n.get(lang, "viethoa.viethoa_432"),
  'gate': i18n.get(lang, "viethoa.viethoa_433"),
  'fence': i18n.get(lang, "viethoa.viethoa_434"),
  'wall': i18n.get(lang, "viethoa.viethoa_435"),
  'torch': i18n.get(lang, "viethoa.viethoa_436"),
  'lantern': i18n.get(lang, "viethoa.viethoa_437"),
  'campfire': i18n.get(lang, "viethoa.viethoa_438"),
  'bed': i18n.get(lang, "viethoa.viethoa_439"),
  'table': i18n.get(lang, "viethoa.viethoa_440"),
  'furnace': i18n.get(lang, "viethoa.viethoa_441"),
  'anvil': i18n.get(lang, "viethoa.viethoa_442"),
  'bucket': i18n.get(lang, "viethoa.viethoa_443"),
  'water': i18n.get(lang, "viethoa.viethoa_444"),
  'lava': 'dung nham',
  'fire': i18n.get(lang, "viethoa.viethoa_445"),
  'food': i18n.get(lang, "viethoa.viethoa_446"),
  'bread': i18n.get(lang, "viethoa.viethoa_447"),
  'apple': i18n.get(lang, "viethoa.viethoa_448"),
  'meat': i18n.get(lang, "viethoa.viethoa_449"),
  'seed': i18n.get(lang, "viethoa.viethoa_450"),
  'wheat': i18n.get(lang, "viethoa.viethoa_451"),
  'carrot': i18n.get(lang, "viethoa.viethoa_452"),
  'potato': i18n.get(lang, "viethoa.viethoa_453"),
  'tree': i18n.get(lang, "viethoa.viethoa_454"),
  'flower': 'hoa',
  'grass': i18n.get(lang, "viethoa.viethoa_455"),
  'sand': i18n.get(lang, "viethoa.viethoa_456"),
  'gravel': i18n.get(lang, "viethoa.viethoa_457"),
  'snow': i18n.get(lang, "viethoa.viethoa_458"),
  'ice': i18n.get(lang, "viethoa.viethoa_459"),
  'rain': i18n.get(lang, "viethoa.viethoa_460"),
  'thunder': i18n.get(lang, "viethoa.viethoa_461"),
  'day': i18n.get(lang, "viethoa.viethoa_462"),
  'night': i18n.get(lang, "viethoa.viethoa_463"),
  'sunrise': i18n.get(lang, "viethoa.viethoa_464"),
  'sunset': i18n.get(lang, "viethoa.viethoa_465"),
  'effect': i18n.get(lang, "viethoa.viethoa_466"),
  'speed': i18n.get(lang, "viethoa.viethoa_467"),
  'strength': i18n.get(lang, "viethoa.viethoa_468"),
  'resistance': i18n.get(lang, "viethoa.viethoa_469"),
  'regeneration': i18n.get(lang, "viethoa.viethoa_470"),
  'invisibility': i18n.get(lang, "viethoa.viethoa_471"),
  'absorption': i18n.get(lang, "viethoa.viethoa_472"),
  'hunger effect': i18n.get(lang, "viethoa.viethoa_473"),
  'poison': i18n.get(lang, "viethoa.viethoa_474"),
  'wither effect': i18n.get(lang, "viethoa.viethoa_475"),
  'jump': i18n.get(lang, "viethoa.viethoa_476"),
  'fly': 'bay',
  'swim': i18n.get(lang, "viethoa.viethoa_477"),
  'sneak': i18n.get(lang, "viethoa.viethoa_478"),
  'sprint': i18n.get(lang, "viethoa.viethoa_479"),
  'gamemode': i18n.get(lang, "viethoa.viethoa_480"),
  'gamerule': i18n.get(lang, "viethoa.viethoa_481"),
  'seed world': i18n.get(lang, "viethoa.viethoa_482"),
  'chunk': 'chunk',
  'render': i18n.get(lang, "viethoa.viethoa_483"),
  'fps': 'FPS',
  'ping': 'ping',
  'lag': i18n.get(lang, "viethoa.viethoa_484"),
  'plugin': 'plugin',
  'mod': 'mod',
  'addon': i18n.get(lang, "viethoa.viethoa_485"),
  'resource': i18n.get(lang, "viethoa.viethoa_486"),
  'texture': 'texture',
  'skin': 'skin',
  'cape': i18n.get(lang, "viethoa.viethoa_487"),
  'click': i18n.get(lang, "viethoa.viethoa_488"),
  'right click': i18n.get(lang, "viethoa.viethoa_489"),
  'left click': i18n.get(lang, "viethoa.viethoa_490"),
  'inventory slot': i18n.get(lang, "viethoa.viethoa_491"),
  'hotbar': i18n.get(lang, "viethoa.viethoa_492"),
  'offhand': i18n.get(lang, "viethoa.viethoa_493"),
  'xp': i18n.get(lang, "viethoa.viethoa_494"),
  'level up': i18n.get(lang, "viethoa.viethoa_495"),
  'respawn': i18n.get(lang, "viethoa.viethoa_496"),
  'death': i18n.get(lang, "viethoa.viethoa_497"),
  'kill': i18n.get(lang, "viethoa.viethoa_498"),
  'pvp': 'PvP',
  'pve': 'PvE',
  'creative mode': i18n.get(lang, "viethoa.viethoa_499"),
  'survival mode': i18n.get(lang, "viethoa.viethoa_500"),
  'spectator mode': i18n.get(lang, "viethoa.viethoa_501"),
  'adventure mode': i18n.get(lang, "viethoa.viethoa_502"),
  'op': 'op',
  'operator': i18n.get(lang, "viethoa.viethoa_503"),
  'console': i18n.get(lang, "viethoa.viethoa_504"),
  'whitelist add': i18n.get(lang, "viethoa.viethoa_505"),
  'whitelist remove': i18n.get(lang, "viethoa.viethoa_506"),
  'first': i18n.get(lang, "viethoa.viethoa_507"),
  'last': i18n.get(lang, "viethoa.viethoa_508"),
  'next': i18n.get(lang, "viethoa.viethoa_509"),
  'previous': i18n.get(lang, "viethoa.viethoa_510"),
  'page': 'trang',
  'list': i18n.get(lang, "viethoa.viethoa_511"),
  'help': i18n.get(lang, "viethoa.viethoa_512"),
  'info': i18n.get(lang, "viethoa.viethoa_513"),
  'search': i18n.get(lang, "viethoa.viethoa_514"),
  'filter': i18n.get(lang, "viethoa.viethoa_515"),
  'sort': i18n.get(lang, "viethoa.viethoa_516"),
  'ascending': i18n.get(lang, "viethoa.viethoa_517"),
  'descending': i18n.get(lang, "viethoa.viethoa_518"),
  'online': i18n.get(lang, "viethoa.viethoa_519"),
  'offline': i18n.get(lang, "viethoa.viethoa_520"),
  'away': i18n.get(lang, "viethoa.viethoa_521"),
  'status': i18n.get(lang, "viethoa.viethoa_522"),
  'profile': i18n.get(lang, "viethoa.viethoa_523"),
  'stats': i18n.get(lang, "viethoa.viethoa_524"),
  'statistics': i18n.get(lang, "viethoa.viethoa_525"),
  'achievement': i18n.get(lang, "viethoa.viethoa_526"),
  'advancement': i18n.get(lang, "viethoa.viethoa_527"),
  'challenge': i18n.get(lang, "viethoa.viethoa_528"),
  'reward': i18n.get(lang, "viethoa.viethoa_529"),
  'prize': i18n.get(lang, "viethoa.viethoa_530"),
  'gift': i18n.get(lang, "viethoa.viethoa_531"),
  'trade': i18n.get(lang, "viethoa.viethoa_532"),
  'exchange': i18n.get(lang, "viethoa.viethoa_533"),
  'transfer': i18n.get(lang, "viethoa.viethoa_534"),
  'deposit': i18n.get(lang, "viethoa.viethoa_535"),
  'withdraw': i18n.get(lang, "viethoa.viethoa_536"),
  'pay': i18n.get(lang, "viethoa.viethoa_537"),
  'tax': i18n.get(lang, "viethoa.viethoa_538"),
  'fee': i18n.get(lang, "viethoa.viethoa_539"),
  'interest': i18n.get(lang, "viethoa.viethoa_540"),
  'auction': i18n.get(lang, "viethoa.viethoa_541"),
  'bid': i18n.get(lang, "viethoa.viethoa_542"),
  'marketplace': i18n.get(lang, "viethoa.viethoa_543"),
  'clan': 'clan',
  'guild': 'guild',
  'faction': i18n.get(lang, "viethoa.viethoa_544"),
  'alliance': i18n.get(lang, "viethoa.viethoa_545"),
  'war': i18n.get(lang, "viethoa.viethoa_546"),
  'peace': i18n.get(lang, "viethoa.viethoa_547"),
  'ally': i18n.get(lang, "viethoa.viethoa_548"),
  'enemy': i18n.get(lang, "viethoa.viethoa_549"),
  'territory': i18n.get(lang, "viethoa.viethoa_550"),
  'claim': i18n.get(lang, "viethoa.viethoa_551"),
  'unclaim': i18n.get(lang, "viethoa.viethoa_552"),
  'protection': i18n.get(lang, "viethoa.viethoa_553"),
  'guard': i18n.get(lang, "viethoa.viethoa_554"),
  'safe': i18n.get(lang, "viethoa.viethoa_555"),
  'unsafe': i18n.get(lang, "viethoa.viethoa_556"),
  'region': i18n.get(lang, "viethoa.viethoa_557"),
  'zone': i18n.get(lang, "viethoa.viethoa_558"),
  'area': i18n.get(lang, "viethoa.viethoa_559"),
  'boundary': i18n.get(lang, "viethoa.viethoa_560"),
  'warp': i18n.get(lang, "viethoa.viethoa_561"),
  'waypoint': i18n.get(lang, "viethoa.viethoa_562"),
  'location': i18n.get(lang, "viethoa.viethoa_563"),
  'coordinates': i18n.get(lang, "viethoa.viethoa_564"),
  'compass': i18n.get(lang, "viethoa.viethoa_565"),
  'map': i18n.get(lang, "viethoa.viethoa_566"),
  'quest': i18n.get(lang, "viethoa.viethoa_567"),
  'mission': i18n.get(lang, "viethoa.viethoa_568"),
  'objective': i18n.get(lang, "viethoa.viethoa_569"),
  'goal': i18n.get(lang, "viethoa.viethoa_570"),
  'npc': 'NPC',
  'villager': i18n.get(lang, "viethoa.viethoa_571"),
  'merchant': i18n.get(lang, "viethoa.viethoa_572"),
  'pet': i18n.get(lang, "viethoa.viethoa_573"),
  'mount': i18n.get(lang, "viethoa.viethoa_574"),
  'companion': i18n.get(lang, "viethoa.viethoa_575"),
  'skill': i18n.get(lang, "viethoa.viethoa_576"),
  'ability': i18n.get(lang, "viethoa.viethoa_577"),
  'talent': i18n.get(lang, "viethoa.viethoa_578"),
  'perk': i18n.get(lang, "viethoa.viethoa_579"),
  'class': i18n.get(lang, "viethoa.viethoa_580"),
  'race': i18n.get(lang, "viethoa.viethoa_581"),
  'profession': i18n.get(lang, "viethoa.viethoa_582"),
  'craft': i18n.get(lang, "viethoa.viethoa_583"),
  'recipe': i18n.get(lang, "viethoa.viethoa_584"),
  'ingredient': i18n.get(lang, "viethoa.viethoa_585"),
  'inventory full': i18n.get(lang, "viethoa.viethoa_586"),
  'not enough': i18n.get(lang, "viethoa.viethoa_587"),
  'required': i18n.get(lang, "viethoa.viethoa_588"),
  'optional': i18n.get(lang, "viethoa.viethoa_589"),
  'mandatory': i18n.get(lang, "viethoa.viethoa_590"),
  'confirm': i18n.get(lang, "viethoa.viethoa_591"),
  'cancel': i18n.get(lang, "viethoa.viethoa_592"),
  'accept': i18n.get(lang, "viethoa.viethoa_593"),
  'deny': i18n.get(lang, "viethoa.viethoa_594"),
  'decline': i18n.get(lang, "viethoa.viethoa_595"),
  'pending': i18n.get(lang, "viethoa.viethoa_596"),
  'approved': i18n.get(lang, "viethoa.viethoa_597"),
  'rejected': i18n.get(lang, "viethoa.viethoa_598"),
  'open': i18n.get(lang, "viethoa.viethoa_599"),
  'close': i18n.get(lang, "viethoa.viethoa_600"),
  'lock': i18n.get(lang, "viethoa.viethoa_601"),
  'unlock': i18n.get(lang, "viethoa.viethoa_602"),
  'public': i18n.get(lang, "viethoa.viethoa_603"),
  'private': i18n.get(lang, "viethoa.viethoa_604"),
  'hidden': i18n.get(lang, "viethoa.viethoa_605"),
  'visible': i18n.get(lang, "viethoa.viethoa_606"),
  'custom': i18n.get(lang, "viethoa.viethoa_607"),
  'random': i18n.get(lang, "viethoa.viethoa_608"),
  'auto': i18n.get(lang, "viethoa.viethoa_609"),
  'manual': i18n.get(lang, "viethoa.viethoa_610")
};
function generateId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let part1 = '';
  for (let i = 0; i < 3; i++) part1 += chars[Math.floor(Math.random() * chars.length)];
  const part2 = String(Math.floor(Math.random() * 9000) + 1000);
  return 'VH-' + part1 + '-' + part2;
}
function formatSize(bytes) {
  if (bytes < 1024) return bytes + '  B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + '  KB';
  return (bytes / (1024 * 1024)).toFixed(2) + '  MB';
}
function progressBar(percent) {
  const total = 20;
  const filled = Math.round(percent / 100 * total);
  const empty = total - filled;
  const filledBar = '█'.repeat(filled);
  const emptyBar = '░'.repeat(empty);
  return filledBar + emptyBar;
}
function formatDuration(ms) {
  if (ms < 1000) return '0.' + Math.floor(ms / 100) + 's';
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const rs = s % 60;
  if (m > 0) return m + 'm  ' + rs + 's';
  return rs + '.' + Math.floor(ms % 1000 / 100) + 's';
}
function translateLine(line) {
  if (line.trim().startsWith('#') || line.trim().startsWith('//') || line.trim() === '') return line;
  const yamlMatch = line.match(/^(\s*)([\w.-]+)(\s*:\s*)(.+)$/);
  if (yamlMatch) {
    const [, indent, key, sep, value] = yamlMatch;
    if (/^[\d.]+$/.test(value.trim()) || /^(true|false)$/i.test(value.trim()) || value.includes('/') || value.includes('\\')) return line;
    const translated = translateText(value);
    return indent + key + sep + translated;
  }
  const propMatch = line.match(/^(\s*)([\w.-]+)(\s*=\s*)(.+)$/);
  if (propMatch) {
    const [, indent, key, sep, value] = propMatch;
    if (/^[\d.]+$/.test(value.trim()) || /^(true|false)$/i.test(value.trim())) return line;
    const translated = translateText(value);
    return indent + key + sep + translated;
  }
  const jsonMatch = line.match(/^(\s*"[\w.-]+":\s*")(.+)(".*,?\s*)$/);
  if (jsonMatch) {
    const [, prefix, value, suffix] = jsonMatch;
    const translated = translateText(value);
    return prefix + translated + suffix;
  }
  return line;
}
function translateText(text) {
  let result = text;
  for (const [en, vi] of Object.entries(DICT)) {
    const regex = new RegExp('\\b' + en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
    result = result.replace(regex, vi);
  }
  return result;
}
module.exports = {
  name: 'viethoa',
  aliases: ['viethoa', 'translate', 'dich'],
  description: 'viethoa.viethoa_611',
  category: 'Utility',
  cooldown: 15,
  data: new SlashCommandBuilder().setName('viethoa').setDescription('🌐 Dịch file YML/YAML/JSON/PROPERTIES sang tiếng Việt').addAttachmentOption(o => o.setName('file').setDescription('Vui lòng đính kèm một tệp tin').setRequired(true)),
  async execute(interactionOrMessage, args, client) {
    const lang = interactionOrMessage.lang || 'vi';
    const i18n = interactionOrMessage.i18n || require('../../../utils/i18n');
    const isSlash = interactionOrMessage.isChatInputCommand?.() ?? false;
    const author = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    let attachment;
    if (isSlash) {
      attachment = interactionOrMessage.options.getAttachment('file');
    } else {
      attachment = interactionOrMessage.attachments?.first();
      interactionOrMessage.delete().catch(() => {});
    }
    if (!attachment) {
      const errEmbed = new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "viethoa.viethoa_614")).setFooter({
        text: i18n.get(lang, "viethoa.viethoa_615")
      });
      if (isSlash) return interactionOrMessage.reply({
        embeds: [errEmbed],
        flags: 64
      });
      return interactionOrMessage.channel.send({
        embeds: [errEmbed]
      }).then(m => setTimeout(() => m.delete().catch(() => {}), 10000));
    }
    const ext = attachment.name.split('.').pop().toLowerCase();
    if (!['yml', 'yaml', 'json', 'properties', 'txt', 'cfg', 'conf', 'toml'].includes(ext)) {
      const errEmbed = new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "viethoa.viethoa_616")).setFooter({
        text: i18n.get(lang, "viethoa.viethoa_617")
      });
      if (isSlash) return interactionOrMessage.reply({
        embeds: [errEmbed],
        flags: 64
      });
      return interactionOrMessage.channel.send({
        embeds: [errEmbed]
      }).then(m => setTimeout(() => m.delete().catch(() => {}), 10000));
    }
    if (attachment.size > 5 * 1024 * 1024) {
      const errEmbed = new EmbedBuilder().setColor(0xFF4757).setDescription(i18n.get(lang, "viethoa.viethoa_618")).setFooter({
        text: i18n.get(lang, "viethoa.viethoa_619")
      });
      if (isSlash) return interactionOrMessage.reply({
        embeds: [errEmbed],
        flags: 64
      });
      return interactionOrMessage.channel.send({
        embeds: [errEmbed]
      }).then(m => setTimeout(() => m.delete().catch(() => {}), 10000));
    }
    const vhId = generateId();
    const startTime = Date.now();
    const loadingEmbed = new EmbedBuilder().setColor(0x5865F2).setTitle(i18n.get(lang, "viethoa.viethoa_620")).setDescription('📄 **File:**  `' + attachment.name + '`\n' + '🔑 **ID:**  `' + vhId + '`\n' + i18n.get(lang, "viethoa.viethoa_621") + formatSize(attachment.size) + '`\n' + i18n.get(lang, "viethoa.viethoa_622") + '🔴 `' + progressBar(0) + '`  **0%**\n' + '⏱️ **ETA:**  `0.0s`\n\n' + i18n.get(lang, "viethoa.viethoa_623")).setFooter({
      text: i18n.get(lang, "viethoa.viethoa_624"),
      iconURL: client.user.displayAvatarURL()
    }).setTimestamp();
    let sentMsg;
    if (isSlash) {
      await interactionOrMessage.reply({
        embeds: [loadingEmbed],
        flags: 64
      });
    } else {
      sentMsg = await interactionOrMessage.channel.send({
        embeds: [loadingEmbed]
      });
    }
    try {
      const response = await axios.get(attachment.url, {
        responseType: 'text',
        timeout: 30000
      });
      const lines = response.data.split('\n');
      const totalLines = lines.length;
      const translatedLines = [];
      let changedCount = 0;
      const updateInterval = Math.max(Math.floor(totalLines / 5), 50);
      for (let i = 0; i < totalLines; i++) {
        const translated = translateLine(lines[i]);
        translatedLines.push(translated);
        if (translated !== lines[i]) changedCount++;
        if ((i + 1) % updateInterval === 0 && i < totalLines - 1) {
          const percent = Math.floor((i + 1) / totalLines * 100);
          const elapsed = Date.now() - startTime;
          const eta = Math.floor(elapsed / (i + 1) * (totalLines - i - 1));
          const progressEmbed = new EmbedBuilder().setColor(0xFFA500).setTitle(i18n.get(lang, "viethoa.viethoa_625")).setDescription('📄 **File:**  `' + attachment.name + '`\n' + '🔑 **ID:**  `' + vhId + '`\n' + i18n.get(lang, "viethoa.viethoa_626") + formatSize(attachment.size) + '`\n' + i18n.get(lang, "viethoa.viethoa_627") + totalLines + i18n.get(lang, "viethoa.viethoa_628") + changedCount + '`\n' + '🟠 `' + progressBar(percent) + '`  **' + percent + '%**\n' + '⏱️ **ETA:**  `' + formatDuration(eta) + '`\n\n' + i18n.get(lang, "viethoa.viethoa_629")).setFooter({
            text: i18n.get(lang, "viethoa.viethoa_630"),
            iconURL: client.user.displayAvatarURL()
          }).setTimestamp();
          try {
            if (isSlash) await interactionOrMessage.editReply({
              embeds: [progressEmbed]
            });else if (sentMsg) await sentMsg.edit({
              embeds: [progressEmbed]
            });
          } catch {}
        }
      }
      const translatedContent = translatedLines.join('\n');
      const elapsed = Date.now() - startTime;
      const outName = vhId + '_' + attachment.name;
      const fileAttachment = new AttachmentBuilder(Buffer.from(translatedContent, 'utf-8'), {
        name: outName
      });
      const doneEmbed = new EmbedBuilder().setColor(0x00D26A).setTitle(i18n.get(lang, "viethoa.viethoa_631")).setDescription('📄 **File:**  `' + attachment.name + '`\n' + '🔑 **ID:**  `' + vhId + '`\n' + i18n.get(lang, "viethoa.viethoa_632") + formatSize(attachment.size) + '`\n' + i18n.get(lang, "viethoa.viethoa_633") + totalLines + '`\n' + i18n.get(lang, "viethoa.viethoa_634") + formatDuration(elapsed) + i18n.get(lang, "viethoa.viethoa_635") + i18n.get(lang, "viethoa.viethoa_636")).setFooter({
        text: i18n.get(lang, "viethoa.viethoa_637"),
        iconURL: client.user.displayAvatarURL()
      }).setTimestamp();
      const preview = translatedContent.substring(0, 300);
      const dmEmbed = new EmbedBuilder().setColor(0x00D26A).setTitle(i18n.get(lang, "viethoa.viethoa_638")).setDescription('🔑 **ID:**  `' + vhId + '`\n\n' + '```' + ext + i18n.get(lang, "viethoa.viethoa_639") + vhId + i18n.get(lang, "viethoa.viethoa_640") + preview + '\n```').setFooter({
        text: i18n.get(lang, "viethoa.viethoa_641") + author.username,
        iconURL: author.displayAvatarURL()
      }).setTimestamp();
      if (isSlash) {
        await interactionOrMessage.editReply({
          embeds: [doneEmbed]
        });
        await author.send({
          embeds: [dmEmbed],
          files: [fileAttachment]
        }).catch(() => {
          interactionOrMessage.followUp({
            content: i18n.get(lang, "viethoa.viethoa_642"),
            flags: 64
          }).catch(() => {});
        });
      } else {
        if (sentMsg) {
          await sentMsg.edit({
            embeds: [doneEmbed]
          });
          setTimeout(() => sentMsg.delete().catch(() => {}), 30000);
        }
        await author.send({
          embeds: [dmEmbed],
          files: [fileAttachment]
        }).catch(async () => {
          if (sentMsg) await sentMsg.edit({
            content: i18n.get(lang, "viethoa.viethoa_643"),
            embeds: [doneEmbed]
          }).catch(() => {});
        });
      }
    } catch (err) {
      const errEmbed = new EmbedBuilder().setColor(0xFF4757).setTitle(i18n.get(lang, "viethoa.viethoa_644")).setDescription('🔑 **ID:**  `' + vhId + '`\n' + '📄 **File:**  `' + attachment.name + '`\n\n' + '```' + err.message + '```').setFooter({
        text: i18n.get(lang, "viethoa.viethoa_645")
      }).setTimestamp();
      if (isSlash) await interactionOrMessage.editReply({
        embeds: [errEmbed]
      }).catch(() => {});else if (sentMsg) await sentMsg.edit({
        embeds: [errEmbed]
      }).then(m => setTimeout(() => m.delete().catch(() => {}), 15000)).catch(() => {});
    }
  }
};