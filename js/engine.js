/* The Oblivion — motor de regras, cartas e IA (sem dependência de DOM) */
(function (root) {
'use strict';

const MAX_HAND = 10, MAX_BOARD = 7, MAX_MANA = 10, HERO_HP = 30;
const KW_NAMES = { taunt: 'Provocar', charge: 'Investida', rush: 'Ímpeto', shield: 'Escudo Divino', wind: 'Fúria de Vento', life: 'Roubo de Vida', invul: 'Invulnerável' };
const ST_NAMES = { conf: 'Confuso', bleed: 'Sangrando', burn: 'Queimando', pois: 'Envenenado', frozen: 'Congelado' };
const CLS_NAMES = { neutro: 'Neutro', mago: 'Zephyrus', guerreiro: 'Kaelor', paladino: 'Caelum', sacerdote: 'Elara' };

/* ------------------------------------------------------------------ cartas */
const CARDS = {};
function def(o) {
  CARDS[o.id] = Object.assign({ type: 'minion', kw: [], rarity: 'comum', cls: 'neutro', text: '', style: 'steel' }, o);
}

// Neutros
def({ id: 'javali', name: 'Javali Selvagem', cost: 1, atk: 1, hp: 2, kw: ['charge'], art: '🐗', text: '**Investida**' });
def({ id: 'musgo', name: 'Sentinela de Musgo', cost: 1, atk: 1, hp: 2, kw: ['taunt'], art: '🌿', text: '**Provocar**' });
def({ id: 'fada', name: 'Fada Curandeira', cost: 1, atk: 1, hp: 1, art: '🧚', bcTgt: 'any', bc: [{ k: 'heal', n: 2, to: 'target' }], text: '**Grito de Guerra:** restaura 2 de Vida de um personagem.' });
def({ id: 'mercenario', name: 'Mercenário', cost: 2, atk: 3, hp: 2, art: '🗡️' });
def({ id: 'engenheiro', name: 'Engenheiro Curioso', cost: 2, atk: 1, hp: 2, art: '🔧', bc: [{ k: 'draw', n: 1 }], text: '**Grito de Guerra:** compre uma carta.' });
def({ id: 'alvorada', name: 'Escudeiro da Alvorada', cost: 2, atk: 2, hp: 1, kw: ['shield'], art: '🤺', text: '**Escudo Divino**' });
def({ id: 'corvo', name: 'Coruja Agourenta', cost: 2, atk: 2, hp: 2, art: '🦉', dr: [{ k: 'draw', n: 1 }], text: '**Último Suspiro:** compre uma carta.' });
def({ id: 'falcoeiro', name: 'Falcão Tempestuoso', cost: 3, atk: 2, hp: 3, kw: ['wind'], art: '🦅', text: '**Fúria de Vento**' });
def({ id: 'golem_barro', name: 'Golem de Barro', cost: 3, atk: 2, hp: 4, kw: ['taunt'], art: '🏺', refs: ['fragmento'], dr: [{ k: 'summon', id: 'fragmento', n: 1 }], text: '**Provocar**\n**Último Suspiro:** invoca um Fragmento de Barro 2/2 com Provocar.' });
def({ id: 'bruxa', name: 'Bruxa do Pântano', cost: 3, atk: 3, hp: 2, art: '🧙‍♀️', bcTgt: 'enemy', bc: [{ k: 'dmg', n: 1, to: 'target' }], text: '**Grito de Guerra:** causa 1 de dano a um inimigo.' });
def({ id: 'sanguessuga', name: 'Morcego Sanguessuga', cost: 3, atk: 2, hp: 3, kw: ['life'], art: '🦇', text: '**Roubo de Vida**' });
def({ id: 'bardo', name: 'Bardo Inspirador', cost: 3, atk: 2, hp: 3, art: '🎻', bcTgt: 'friendMinion', bc: [{ k: 'buff', atk: 1, hp: 1, to: 'target' }], text: '**Grito de Guerra:** dá +1/+1 a um lacaio aliado.' });
def({ id: 'raposa', name: 'Raposa Veloz', cost: 3, atk: 3, hp: 2, kw: ['rush'], art: '🦊', text: '**Ímpeto**' });
def({ id: 'guardiao', name: 'Guardião de Ferro', cost: 4, atk: 3, hp: 5, kw: ['taunt'], ab: ['rage'], art: '🛡️', text: '**Provocar**. Ganha +1 de Ataque toda vez que sofre dano e sobrevive.' });
def({ id: 'dragonete', name: 'Dragonete Flamejante', cost: 4, atk: 3, hp: 4, art: '🐲', bc: [{ k: 'dmg', n: 1, to: 'allEnemyMinions' }], text: '**Grito de Guerra:** causa 1 de dano a todos os lacaios inimigos.' });
def({ id: 'capitao', name: 'Capitão da Guarda', cost: 4, atk: 3, hp: 3, art: '💂', bc: [{ k: 'summon', id: 'recruta', n: 1 }], text: '**Grito de Guerra:** invoca um Recruta 1/1.' });
def({ id: 'creeper', name: 'Creeper', cost: 5, atk: 4, hp: 4, art: '', dr: [{ k: 'dmg', n: 3, to: 'allEnemies' }], text: '**Último Suspiro:** causa 3 de dano a todos os inimigos.' });
def({ id: 'feras', name: 'Mestre das Feras', cost: 5, atk: 4, hp: 4, art: '🏹', bc: [{ k: 'summon', id: 'lobo', n: 1 }], text: '**Grito de Guerra:** invoca um Lobo Cinzento 2/2.' });
def({ id: 'arcanista', name: 'Arcanista Ancião', cost: 5, atk: 3, hp: 6, art: '🧓', bc: [{ k: 'draw', n: 2 }], text: '**Grito de Guerra:** compre 2 cartas.' });
def({ id: 'golem', name: 'Golem Colossal', cost: 6, atk: 6, hp: 7, art: '🤖' });
def({ id: 'serpente', name: 'Serpente do Abismo', cost: 6, atk: 5, hp: 6, art: '🐍', dr: [{ k: 'poison', to: 'allEnemyMinions' }], text: '**Último Suspiro:** **Envenena** todos os lacaios inimigos.' });
def({ id: 'dragao', name: 'Dragão Ancião', cost: 7, atk: 6, hp: 6, rarity: 'raro', art: '🐉', bc: [{ k: 'dmg', n: 3, to: 'allEnemyMinions' }], text: '**Grito de Guerra:** causa 3 de dano a todos os lacaios inimigos.' });
def({ id: 'magma', name: 'Senhor do Magma', cost: 8, atk: 8, hp: 8, rarity: 'lendário', art: '🌋', bc: [{ k: 'wipe' }], text: '**Grito de Guerra:** destrói **todos** os outros lacaios.' });
def({ id: 'rainha', name: 'Rainha Dracônica', cost: 9, atk: 8, hp: 8, rarity: 'lendário', art: '👑', bc: [{ k: 'setHp', n: 15, to: 'enemyHero' }], text: '**Grito de Guerra:** a Vida do herói inimigo se torna 15 (se for maior).' });
def({ id: 'tita', name: 'Titã do Éter', cost: 10, atk: 10, hp: 10, kw: ['taunt'], rarity: 'lendário', art: '🗿', text: '**Provocar**' });

// Fichas
def({ id: 'recruta', name: 'Recruta', cost: 1, atk: 1, hp: 1, art: '⚔️', token: true });
def({ id: 'lobo', name: 'Lobo Cinzento', cost: 2, atk: 2, hp: 2, art: '🐺', token: true });
def({ id: 'moeda', name: 'A Moeda', cost: 0, type: 'spell', art: '🪙', token: true, style: 'holy', fx: [{ k: 'mana', n: 1 }], text: 'Ganhe 1 cristal de mana neste turno.' });

// Mago
def({ id: 'raio_gelido', name: 'Raio Gélido', cls: 'mago', cost: 2, type: 'spell', art: '❄️', style: 'frost', tgt: 'any', fx: [{ k: 'dmg', n: 3, to: 'target' }, { k: 'freeze', to: 'target' }], text: 'Causa 3 de dano a um personagem e o **Congela**.' });
def({ id: 'bola_fogo', name: 'Bola de Fogo', cls: 'mago', cost: 4, type: 'spell', art: '🔥', style: 'fire', tgt: 'any', fx: [{ k: 'dmg', n: 6, to: 'target' }], text: 'Causa 6 de dano a um personagem.' });
def({ id: 'nevasca', name: 'Nevasca', cls: 'mago', cost: 5, type: 'spell', rarity: 'raro', art: '🌨️', style: 'frost', fx: [{ k: 'dmg', n: 2, to: 'allEnemyMinions' }, { k: 'freeze', to: 'allEnemyMinions' }], text: 'Causa 2 de dano a todos os lacaios inimigos e os **Congela**.' });
def({ id: 'inteligencia', name: 'Inteligência Arcana', cls: 'mago', cost: 3, type: 'spell', art: '📖', style: 'arcane', fx: [{ k: 'draw', n: 2 }], text: 'Compre 2 cartas.' });
def({ id: 'explosao', name: 'Explosão Arcana', cls: 'mago', cost: 2, type: 'spell', art: '✨', style: 'arcane', fx: [{ k: 'dmg', n: 1, to: 'allEnemies' }], text: 'Causa 1 de dano a todos os inimigos.' });
def({ id: 'pirotecnico', name: 'Pirotécnico', cls: 'mago', cost: 3, atk: 2, hp: 3, art: '🧞', bcTgt: 'any', bc: [{ k: 'dmg', n: 1, to: 'target' }], text: '**Grito de Guerra:** causa 1 de dano a um personagem.' });
def({ id: 'elemental_gelo', name: 'Elemental do Gelo', cls: 'mago', cost: 4, atk: 3, hp: 5, art: '🧊', bcTgt: 'enemyMinion', bc: [{ k: 'freeze', to: 'target' }], text: '**Grito de Guerra:** **Congela** um lacaio inimigo.' });
def({ id: 'arquimago', name: 'Arquimago Ignis', cls: 'mago', cost: 6, atk: 4, hp: 6, rarity: 'raro', art: '🔮', bc: [{ k: 'dmg', n: 2, to: 'allEnemies' }], text: '**Grito de Guerra:** causa 2 de dano a todos os inimigos.' });

// Guerreiro
def({ id: 'execucao', name: 'Execução', cls: 'guerreiro', cost: 1, type: 'spell', art: '🪓', style: 'steel', tgt: 'damagedEnemyMinion', fx: [{ k: 'destroy', to: 'target' }], text: 'Destrói um lacaio inimigo ferido.' });
def({ id: 'muralha', name: 'Muralha', cls: 'guerreiro', cost: 2, type: 'spell', art: '🧱', style: 'steel', fx: [{ k: 'armor', n: 5 }], text: 'Ganhe 5 de Armadura.' });
def({ id: 'rugido', name: 'Rugido de Batalha', cls: 'guerreiro', cost: 2, type: 'spell', art: '📣', style: 'blood', fx: [{ k: 'buff', atk: 1, hp: 1, to: 'allFriendMinions' }], text: 'Dá +1/+1 aos seus lacaios.' });
def({ id: 'golpe_escudo', name: 'Golpe de Escudo', cls: 'guerreiro', cost: 3, type: 'spell', rarity: 'raro', art: '🔰', style: 'steel', tgt: 'enemyMinion', fx: [{ k: 'dmg', n: 'armor', to: 'target' }], text: 'Causa dano igual à sua Armadura a um lacaio inimigo.' });
def({ id: 'armeiro', name: 'Armeiro Anão', cls: 'guerreiro', cost: 2, atk: 1, hp: 4, art: '🔨', bc: [{ k: 'armor', n: 2 }], text: '**Grito de Guerra:** ganhe 2 de Armadura.' });
def({ id: 'berserker', name: 'Berserker Rubro', cls: 'guerreiro', cost: 3, atk: 2, hp: 4, kw: ['wind'], art: '🦍', text: '**Fúria de Vento**' });
def({ id: 'touro', name: 'Touro de Guerra', cls: 'guerreiro', cost: 4, atk: 4, hp: 3, kw: ['charge'], art: '🐂', text: '**Investida**' });
def({ id: 'campeao', name: 'Campeão de Ferro', cls: 'guerreiro', cost: 5, atk: 4, hp: 6, kw: ['taunt'], rarity: 'raro', art: '💪', bc: [{ k: 'armor', n: 4 }], text: '**Provocar**\n**Grito de Guerra:** ganhe 4 de Armadura.' });

// Paladino
def({ id: 'bencao', name: 'Fortalecer', cls: 'paladino', cost: 1, type: 'spell', art: '🙌', style: 'holy', tgt: 'friendMinion', fx: [{ k: 'buff', atk: 3, hp: 0, to: 'target' }], text: 'Dá +3 de Ataque a um lacaio aliado.' });
def({ id: 'protecao', name: 'Mão da Proteção', cls: 'paladino', cost: 1, type: 'spell', art: '🔆', style: 'holy', tgt: 'friendMinion', fx: [{ k: 'shield', to: 'target' }], text: 'Dá **Escudo Divino** a um lacaio aliado.' });
def({ id: 'consagracao', name: 'Consagração', cls: 'paladino', cost: 3, type: 'spell', rarity: 'raro', art: '🌟', style: 'holy', fx: [{ k: 'shield', to: 'allFriendMinions' }], text: 'Dá **Escudo Divino** a todos os seus lacaios.' });
def({ id: 'chamado', name: 'Chamado às Armas', cls: 'paladino', cost: 4, type: 'spell', art: '🎺', style: 'holy', fx: [{ k: 'summon', id: 'recruta', n: 3 }], text: 'Invoca três Recrutas 1/1.' });
def({ id: 'cavaleiro', name: 'Cavaleiro da Aurora', cls: 'paladino', cost: 3, atk: 3, hp: 2, kw: ['shield'], art: '🏇', text: '**Escudo Divino**' });
def({ id: 'guardiao_sagrado', name: 'Bastião Sagrado', cls: 'paladino', cost: 5, atk: 4, hp: 5, kw: ['taunt', 'shield'], rarity: 'raro', art: '🏰', text: '**Provocar**\n**Escudo Divino**' });
def({ id: 'comandante', name: 'Comandante Solar', cls: 'paladino', cost: 5, atk: 4, hp: 4, art: '🎖️', bc: [{ k: 'buff', atk: 1, hp: 1, to: 'allFriendMinions' }], text: '**Grito de Guerra:** dá +1/+1 aos seus outros lacaios.' });
def({ id: 'arcanjo', name: 'Arcanjo', cls: 'paladino', cost: 8, atk: 6, hp: 6, kw: ['taunt', 'shield', 'life'], rarity: 'lendário', art: '👼', text: '**Provocar**, **Escudo Divino**, **Roubo de Vida**' });

// Sacerdote
def({ id: 'palavra_dor', name: 'Pergaminho da Dor', cls: 'sacerdote', cost: 1, type: 'spell', art: '🕯️', style: 'shadow', tgt: 'weakEnemyMinion', fx: [{ k: 'destroy', to: 'target' }], text: 'Destrói um lacaio inimigo com 3 ou menos de Ataque.' });
def({ id: 'palavra_morte', name: 'Pergaminho da Morte', cls: 'sacerdote', cost: 5, type: 'spell', art: '💀', style: 'shadow', tgt: 'strongEnemyMinion', fx: [{ k: 'destroy', to: 'target' }], text: 'Destrói um lacaio inimigo com 5 ou mais de Ataque.' });
def({ id: 'cura_maior', name: 'Cura Maior', cls: 'sacerdote', cost: 3, type: 'spell', art: '💗', style: 'holy', tgt: 'any', fx: [{ k: 'heal', n: 6, to: 'target' }], text: 'Restaura 6 de Vida de um personagem.' });
def({ id: 'nova_sagrada', name: 'Nova Sagrada', cls: 'sacerdote', cost: 5, type: 'spell', rarity: 'raro', art: '💫', style: 'holy', fx: [{ k: 'dmg', n: 2, to: 'allEnemies' }, { k: 'heal', n: 2, to: 'allFriends' }], text: 'Causa 2 de dano a todos os inimigos e restaura 2 de Vida dos seus personagens.' });
def({ id: 'palavra_escudo', name: 'Pergaminho do Escudo', cls: 'sacerdote', cost: 1, type: 'spell', art: '📜', style: 'holy', tgt: 'friendMinion', fx: [{ k: 'buff', atk: 0, hp: 2, to: 'target' }, { k: 'draw', n: 1 }], text: 'Dá +2 de Vida a um lacaio aliado e compre uma carta.' });
def({ id: 'dominar', name: 'Dominar Mente', cls: 'sacerdote', cost: 8, type: 'spell', rarity: 'lendário', art: '🧠', style: 'shadow', tgt: 'enemyMinion', needsSpace: true, fx: [{ k: 'steal', to: 'target' }], text: 'Assuma o controle de um lacaio inimigo.' });
def({ id: 'acolito', name: 'Acólito da Luz', cls: 'sacerdote', cost: 2, atk: 1, hp: 3, art: '🙏', bcTgt: 'any', bc: [{ k: 'heal', n: 2, to: 'target' }], text: '**Grito de Guerra:** restaura 2 de Vida de um personagem.' });
def({ id: 'anjo', name: 'Anjo da Misericórdia', cls: 'sacerdote', cost: 6, atk: 4, hp: 6, kw: ['life'], rarity: 'raro', art: '😇', bc: [{ k: 'heal', n: 4, to: 'ownHero' }], text: '**Roubo de Vida**\n**Grito de Guerra:** restaura 4 de Vida do seu herói.' });

/* ---- Fichas extras */
def({ id: 'ovelha', name: 'Ovelha', cost: 1, atk: 1, hp: 1, art: '🐑', token: true });
def({ id: 'filhote', name: 'Filhote de Fênix', cost: 2, atk: 2, hp: 2, art: '🐤', token: true });

/* ---- Mago (novas) */
def({ id: 'misseis', name: 'Mísseis Arcanos', cls: 'mago', cost: 1, type: 'spell', art: '☄️', style: 'arcane', fx: [{ k: 'randDmg', n: 1, times: 3 }], text: 'Dispara 3 mísseis que causam 1 de dano cada a inimigos aleatórios.' });
def({ id: 'polimorfia', name: 'Polimorfia', cls: 'mago', cost: 3, type: 'spell', art: '🐑', style: 'arcane', tgt: 'enemyMinion', fx: [{ k: 'transform', id: 'ovelha', to: 'target' }], text: 'Transforma um lacaio inimigo em uma Ovelha 1/1.' });
def({ id: 'familiar', name: 'Familiar Arcano', cls: 'mago', cost: 2, atk: 2, hp: 2, art: '🐈', bc: [{ k: 'randDmg', n: 1, times: 1 }], text: '**Grito de Guerra:** causa 1 de dano a um inimigo aleatório.' });
def({ id: 'mago_batalha', name: 'Mago de Batalha', cls: 'mago', cost: 4, atk: 3, hp: 4, art: '🧙‍♂️', bcTgt: 'enemyMinion', bc: [{ k: 'dmg', n: 2, to: 'target' }], text: '**Grito de Guerra:** causa 2 de dano a um lacaio inimigo.' });
def({ id: 'fenix', name: 'Fênix', cls: 'mago', cost: 6, atk: 5, hp: 4, rarity: 'raro', art: '🪶', dr: [{ k: 'summon', id: 'filhote', n: 1 }], text: '**Último Suspiro:** invoca um Filhote de Fênix 2/2.' });
def({ id: 'meteoros', name: 'Chuva de Meteoros', cls: 'mago', cost: 7, type: 'spell', rarity: 'raro', art: '🌠', style: 'fire', fx: [{ k: 'dmg', n: 4, to: 'allEnemies' }], text: 'Causa 4 de dano a todos os inimigos.' });

/* ---- Guerreiro (novas) */
def({ id: 'machado', name: 'Machado Arremessado', cls: 'guerreiro', cost: 1, type: 'spell', art: '🔪', style: 'steel', tgt: 'enemy', fx: [{ k: 'dmg', n: 2, to: 'target' }], text: 'Causa 2 de dano a um inimigo.' });
def({ id: 'golpe_brutal', name: 'Golpe Brutal', cls: 'guerreiro', cost: 3, type: 'spell', art: '💥', style: 'blood', tgt: 'enemyMinion', fx: [{ k: 'dmg', n: 4, to: 'target' }], text: 'Causa 4 de dano a um lacaio inimigo.' });
def({ id: 'furia_total', name: 'Fúria', cls: 'guerreiro', cost: 3, type: 'spell', art: '😤', style: 'blood', fx: [{ k: 'buff', atk: 2, hp: 0, to: 'allFriendMinions' }], text: 'Dá +2 de Ataque aos seus lacaios.' });
def({ id: 'lider_bando', name: 'Líder do Bando', cls: 'guerreiro', cost: 4, atk: 3, hp: 3, art: '🦁', bc: [{ k: 'buff', atk: 1, hp: 0, to: 'allFriendMinions' }], text: '**Grito de Guerra:** dá +1 de Ataque aos seus outros lacaios.' });
def({ id: 'carrasco', name: 'Carrasco Implacável', cls: 'guerreiro', cost: 5, atk: 5, hp: 3, kw: ['charge'], art: '🦹', text: '**Investida**' });
def({ id: 'lorde_guerra', name: 'Lorde da Guerra', cls: 'guerreiro', cost: 8, atk: 8, hp: 8, kw: ['charge'], rarity: 'lendário', art: '👺', bc: [{ k: 'armor', n: 8 }], text: '**Investida**\n**Grito de Guerra:** ganhe 8 de Armadura.' });

/* ---- Paladino (novas) */
def({ id: 'julgamento', name: 'Julgamento Divino', cls: 'paladino', cost: 3, type: 'spell', art: '⚖️', style: 'holy', tgt: 'enemyMinion', fx: [{ k: 'dmg', n: 3, to: 'target' }, { k: 'heal', n: 3, to: 'ownHero' }], text: 'Causa 3 de dano a um lacaio inimigo e restaura 3 de Vida do seu herói.' });
def({ id: 'estandarte', name: 'Estandarte Sagrado', cls: 'paladino', cost: 2, type: 'spell', art: '🚩', style: 'holy', tgt: 'friendMinion', fx: [{ k: 'buff', atk: 1, hp: 1, to: 'target' }, { k: 'shield', to: 'target' }], text: 'Dá +1/+1 e **Escudo Divino** a um lacaio aliado.' });
def({ id: 'escudeiro_fiel', name: 'Escudeiro Fiel', cls: 'paladino', cost: 2, atk: 2, hp: 3, kw: ['taunt'], art: '🪖', text: '**Provocar**' });
def({ id: 'templario', name: 'Templário Solar', cls: 'paladino', cost: 6, atk: 5, hp: 5, rarity: 'raro', art: '☀️', bc: [{ k: 'heal', n: 4, to: 'ownHero' }, { k: 'summon', id: 'recruta', n: 1 }], text: '**Grito de Guerra:** restaura 4 de Vida do seu herói e invoca um Recruta 1/1.' });
def({ id: 'furia_sagrada', name: 'Fúria Sagrada', cls: 'paladino', cost: 5, type: 'spell', art: '🔱', style: 'holy', tgt: 'any', fx: [{ k: 'dmg', n: 5, to: 'target' }, { k: 'heal', n: 5, to: 'ownHero' }], text: 'Causa 5 de dano a um personagem e restaura 5 de Vida do seu herói.' });

/* ---- Sacerdote (novas) */
def({ id: 'silencio', name: 'Silenciar', cls: 'sacerdote', cost: 1, type: 'spell', art: '🤫', style: 'shadow', tgt: 'minion', fx: [{ k: 'silence', to: 'target' }], text: '**Silencia** um lacaio: ele perde palavras-chave, efeitos e congelamento.' });
def({ id: 'pacto', name: 'Pacto Sombrio', cls: 'sacerdote', cost: 2, type: 'spell', art: '🩸', style: 'shadow', tgt: 'enemyMinion', fx: [{ k: 'dmg', n: 4, to: 'target' }, { k: 'dmg', n: 2, to: 'ownHero' }], text: 'Causa 4 de dano a um lacaio inimigo e 2 de dano ao seu herói.' });
def({ id: 'circulo', name: 'Círculo de Cura', cls: 'sacerdote', cost: 2, type: 'spell', art: '⭕', style: 'holy', fx: [{ k: 'heal', n: 4, to: 'allFriends' }], text: 'Restaura 4 de Vida de todos os seus personagens.' });
def({ id: 'clerigo', name: 'Clérigo da Lua', cls: 'sacerdote', cost: 4, atk: 3, hp: 5, art: '🌙', bc: [{ k: 'silence', to: 'allEnemyMinions' }], text: '**Grito de Guerra:** **Silencia** todos os lacaios inimigos.' });
def({ id: 'sombra', name: 'Vampiro Sombrio', cls: 'sacerdote', cost: 3, atk: 3, hp: 2, kw: ['life'], art: '🧛', text: '**Roubo de Vida**' });
def({ id: 'espectro', name: 'Espectro Fantasma', cls: 'sacerdote', cost: 4, atk: 3, hp: 4, art: '👻', dr: [{ k: 'draw', n: 1 }], text: '**Último Suspiro:** compre uma carta.' });

/* ---- Neutras (novas) */
def({ id: 'ratazana', name: 'Ratazana', cost: 1, atk: 1, hp: 1, art: '🐀' });
def({ id: 'arqueiro', name: 'Arqueiro Élfico', cost: 2, atk: 2, hp: 1, art: '🧝', bcTgt: 'enemy', bc: [{ k: 'dmg', n: 1, to: 'target' }], text: '**Grito de Guerra:** causa 1 de dano a um inimigo.' });
def({ id: 'mercador', name: 'Mercador Astuto', cost: 2, atk: 1, hp: 3, art: '💰', bc: [{ k: 'give', id: 'moeda' }], text: '**Grito de Guerra:** receba a Moeda.' });
def({ id: 'cultista', name: 'Cultista Fanático', cost: 2, atk: 2, hp: 2, art: '😈', dr: [{ k: 'dmg', n: 2, to: 'enemyHero' }], text: '**Último Suspiro:** causa 2 de dano ao herói inimigo.' });
def({ id: 'errante', name: 'Cavaleiro Errante', cost: 3, atk: 3, hp: 4, art: '🐴' });
def({ id: 'assassino', name: 'Assassino das Sombras', cost: 4, atk: 5, hp: 2, kw: ['rush'], art: '🥷', text: '**Ímpeto**' });
def({ id: 'troll', name: 'Troll da Montanha', cost: 5, atk: 5, hp: 5, tr: { turnStart: [{ k: 'heal', n: 2, to: 'self' }] }, art: '🧌', text: '**Início do turno:** restaura 2 de Vida de si mesmo.' });
def({ id: 'gigante_gelo', name: 'Iéti', cost: 6, atk: 5, hp: 6, rarity: 'raro', art: '🏔️', bc: [{ k: 'freeze', to: 'allEnemyMinions' }], text: '**Grito de Guerra:** **Congela** todos os lacaios inimigos.' });
def({ id: 'wyvern', name: 'Wyvern Tempestuosa', cost: 7, atk: 5, hp: 6, kw: ['wind'], rarity: 'raro', art: '🦎', text: '**Fúria de Vento**' });

/* ---- Novas mecânicas: Estádios e condições */
def({ id: 'jeff', name: 'Jeff, o Assassino', cost: 6, atk: 5, hp: 5, kw: ['charge'], ab: ['jeff'], art: '🔪', text: '**Investida**. Causa **Sangramento** no lacaio que atacar. Se o alvo já tiver uma condição negativa, causa +2 de dano.' });
def({ id: 'slenderman', name: 'Slenderman', cost: 8, atk: 5, hp: 5, rarity: 'lendário', art: '🕴️', bcTgt: null, bc: [{ k: 'confuse', to: 'allEnemyMinions', gain: { atk: 1, hp: 1 } }], text: '**Grito de Guerra:** deixa todos os lacaios inimigos **Confusos**. Ganha +1/+1 para cada um.' });
def({ id: 'pomni', name: 'Pomni', cost: 4, atk: 2, hp: 3, ab: ['pomni'], art: '🤡', text: 'Se você controla 3 ou mais lacaios, todos eles ganham +1/+1.' });
def({ id: 'shrek', name: 'Shrek', cost: 7, atk: 4, hp: 6, art: '🧅', bc: [{ k: 'buff', atk: 0, hp: 3, to: 'self', if: 'stadium' }], text: '**Grito de Guerra:** se houver um **Estádio** em jogo, ganha +3 de Vida.' });
def({ id: 'steve', name: 'Steve', cost: 4, atk: 3, hp: 5, art: '⛏️', refs: ['suit_up'], bc: [{ k: 'give', id: 'suit_up' }], pw: [{ cost: 1, name: 'Construir', fx: [{ k: 'draw', n: 1 }] }], text: '**Grito de Guerra:** compre a carta **Suit Up**.\n**Poder (1) – Construir:** compre uma carta.' });
def({ id: 'noob', name: 'Noob', cost: 3, atk: 2, hp: 2, art: '🧱', bc: [{ k: 'discover', ids: ['noob_cola', 'noob_espada', 'noob_coil'] }], text: '**Grito de Guerra:** **Descobrir** um item clássico.' });
def({ id: 'noob_cola', name: 'Bloxy Cola', cost: 0, type: 'spell', art: '🥤', token: true, style: 'holy', fx: [{ k: 'mana', n: 2 }], text: 'Ganhe 2 cristais de mana neste turno.' });
def({ id: 'noob_espada', name: 'Linked Sword', cost: 1, type: 'spell', art: '🗡️', token: true, style: 'blood', fx: [{ k: 'buff', atk: 2, hp: 0, to: 'noobs' }], text: 'Seus **Noobs** em campo ganham +2 de Ataque.' });
def({ id: 'noob_coil', name: 'Regen Coil', cost: 1, type: 'spell', art: '🌀', token: true, style: 'holy', fx: [{ k: 'buff', atk: 0, hp: 2, to: 'noobs' }], text: 'Seus **Noobs** em campo ganham +2 de Vida.' });
def({ id: 'trollface', name: 'Trollface', cost: 4, atk: 3, hp: 3, rarity: 'raro', art: '😏', bc: [{ k: 'manaDrain', n: 3 }], text: '**Grito de Guerra:** no próximo turno do inimigo, ele perde 3 cristais de mana.' });
def({ id: 'miku', name: 'Hatsune Miku', cost: 5, atk: 3, hp: 4, rarity: 'raro', art: '🎤', bc: [{ k: 'heal', n: 'cnt', to: 'allFriends' }], text: '**Grito de Guerra:** restaura Vida de todos os seus personagens igual ao número de lacaios que você controla (contando ela).' });
def({ id: 'capivara', name: 'Capivara', cost: 3, atk: 0, hp: 3, art: '🦫', bc: [{ k: 'heal', n: 8, to: 'allFriendMinions', if: 'stadium' }], text: '**Grito de Guerra:** se houver um **Estádio** em jogo, restaura 8 de Vida dos seus outros lacaios.' });
def({ id: 'yuta', name: 'Yuta Okkotsu', cost: 7, atk: 6, hp: 4, rarity: 'raro', art: '🧿', bcTgt: 'minion', bc: [{ k: 'copy', to: 'target' }], pw: [{ cost: 6, name: 'Canhão do amor verdadeiro', tgt: 'any', fx: [{ k: 'dmg', n: 8, to: 'target' }] }], text: '**Grito de Guerra:** copia o efeito de um lacaio em campo. **Poder (6) – Canhão do amor verdadeiro:** causa 8 de dano a um alvo.' });
def({ id: 'cancelamento', name: 'Cancelamento', cost: 4, type: 'spell', art: '🚫', style: 'arcane', tgt: 'enemyMinion', fx: [{ k: 'bounce', to: 'target' }], text: 'Devolve um lacaio inimigo ao baralho do dono.' });
def({ id: 'post_reddit', name: 'Post do Reddit', cost: 4, type: 'spell', art: '📱', style: 'shadow', tgt: 'minion', fx: [{ k: 'poison', to: 'target' }, { k: 'buff', atk: 2, hp: 2, to: 'target' }], text: 'Deixa um lacaio **Envenenado**, mas ele ganha +2/+2.' });
def({ id: 'backrooms', name: 'Backrooms', cost: 2, type: 'stadium', art: '🏢', style: 'shadow', st: { conf: true }, text: 'Enquanto em jogo, todos os lacaios (seus e inimigos) ficam **Confusos**.' });
def({ id: 'plains', name: 'Plains Field', cost: 4, type: 'stadium', art: '🌾', style: 'holy', st: { hp: 2 }, text: 'Enquanto em jogo, todos os lacaios (seus e inimigos) têm +2 de Vida.' });
def({ id: 'vulcao', name: 'Campo Vulcânico', cost: 3, type: 'stadium', art: '🌋', style: 'fire', st: { tick: 'burnRand' }, text: 'No início do turno de cada jogador, um lacaio aleatório dele começa a **Queimar**.' });
def({ id: 'santuario', name: 'Santuário Antigo', cost: 3, type: 'stadium', art: '⛩️', style: 'holy', st: { tick: 'heal1' }, text: 'No início do turno de cada jogador, restaura 1 de Vida de todos os personagens dele e remove suas condições.' });
def({ id: 'naja', name: 'Naja Sombria', cost: 3, atk: 2, hp: 2, art: '🐍', bcTgt: 'enemyMinion', bc: [{ k: 'poison', to: 'target' }], text: '**Grito de Guerra:** **Envenena** um lacaio inimigo.' });
def({ id: 'salamandra', name: 'Salamandra Ardente', cost: 3, atk: 3, hp: 2, art: '🔥', bcTgt: 'enemyMinion', bc: [{ k: 'burn', to: 'target' }], text: '**Grito de Guerra:** faz um lacaio inimigo **Queimar**.' });
def({ id: 'cacos', name: 'Cacos de Vidro', cost: 2, type: 'spell', art: '🍾', style: 'blood', fx: [{ k: 'dmg', n: 1, to: 'allEnemyMinions' }, { k: 'bleed', to: 'allEnemyMinions' }], text: 'Causa 1 de dano e **Sangramento** a todos os lacaios inimigos.' });
def({ id: 'nevoa', name: 'Névoa Mental', cost: 3, type: 'spell', art: '🌫️', style: 'arcane', fx: [{ k: 'confuse', to: 'allEnemyMinions' }], text: '**Confunde** todos os lacaios inimigos.' });

/* ---- Poder, Descobrir, Combo e retorno ao baralho */
def({ id: 'jason', name: 'Jason Voorhees', cost: 5, atk: 5, hp: 6, rarity: 'raro', art: '🪓', dr: [{ k: 'toDeck', id: 'jason_ret' }], text: '**Último Suspiro:** volta ao seu baralho (apenas uma vez).' });
def({ id: 'jason_ret', name: 'Jason Voorhees', cost: 5, atk: 5, hp: 6, rarity: 'raro', art: '🪓', token: true, text: 'Já voltou do túmulo uma vez.' });
def({ id: 'franco', name: 'Franco-Atirador', cost: 4, atk: 3, hp: 3, art: '🎯', pw: [{ cost: 2, name: 'Disparo', tgt: 'any', fx: [{ k: 'dmg', n: 1, to: 'target' }] }], text: '**Poder (2) – Disparo:** causa 1 de dano a um alvo.' });
def({ id: 'curandeira', name: 'Curandeira da Vila', cost: 3, atk: 1, hp: 4, art: '🧑‍⚕️', pw: [{ cost: 2, name: 'Remédio', tgt: 'friend', fx: [{ k: 'heal', n: 3, to: 'target' }] }], text: '**Poder (2) – Remédio:** restaura 3 de Vida de um aliado.' });
def({ id: 'torre', name: 'Torre de Vigia', cost: 3, atk: 0, hp: 5, kw: ['taunt'], art: '🗼', pw: [{ cost: 2, name: 'Reforçar', tgt: 'friendMinion', fx: [{ k: 'buff', atk: 0, hp: 2, to: 'target' }] }], text: '**Provocar.** **Poder (2) – Reforçar:** dá +0/+2 a um lacaio aliado.' });
def({ id: 'sifao', name: 'Mago Sombrio', cost: 5, atk: 3, hp: 5, rarity: 'raro', art: '🧛', pw: [{ cost: 3, name: 'Sifão', tgt: 'enemy', fx: [{ k: 'dmg', n: 2, to: 'target' }, { k: 'heal', n: 2, to: 'ownHero' }] }], text: '**Poder (3) – Sifão:** causa 2 de dano a um inimigo e restaura 2 de Vida do seu herói.' });
def({ id: 'ceifador', name: 'Ceifador Abóbora', cost: 8, atk: 6, hp: 6, rarity: 'lendário', art: '💀', pw: [{ cost: 4, name: 'Colheita', tgt: 'enemyMinion', fx: [{ k: 'destroy', to: 'target' }] }], text: '**Poder (4) – Colheita:** destrói um lacaio inimigo.' });
def({ id: 'bibliotecaria', name: 'Bibliotecária Arcana', cost: 3, atk: 2, hp: 3, art: '📚', bc: [{ k: 'discover', type: 'spell' }], text: '**Grito de Guerra:** **Descobrir** uma magia.' });
def({ id: 'mothman', name: 'Mothman', cost: 4, atk: 3, hp: 4, rarity: 'raro', art: '🦋', pw: [{ cost: 1, name: 'Presságio', fx: [{ k: 'omen' }] }], text: '**Poder (1):** **Presságio** — veja as 3 cartas do topo do baralho inimigo e coloque uma no fundo.' });
def({ id: 'espelho', name: 'Espelho Quebrado', cost: 1, type: 'spell', art: '🪞', style: 'arcane', tgt: 'minion', fx: [{ k: 'swap', to: 'target' }], text: 'Troca o Ataque e a Vida de um lacaio.' });
def({ id: 'mare', name: 'Maré do Tempo', cost: 5, type: 'spell', rarity: 'raro', art: '🌊', style: 'arcane', fx: [{ k: 'tide' }], text: 'Devolve **todos os lacaios** às mãos de seus donos.' });
def({ id: 'oraculo', name: 'Oráculo Cego', cost: 2, type: 'spell', art: '🔮', style: 'arcane', fx: [{ k: 'oracle' }], text: 'Veja as 3 cartas do topo do seu baralho. Compre uma; as outras vão para o fundo.' });
def({ id: 'duelista', name: 'Duelista Errante', cost: 3, atk: 3, hp: 3, art: '🤺', bc: [{ k: 'duel' }], text: '**Grito de Guerra:** duela um lacaio inimigo aleatório (ambos causam dano um ao outro).' });
def({ id: 'bomba_rel', name: 'Bomba-Relógio', cost: 2, type: 'spell', art: '⏱️', style: 'fire', fx: [{ k: 'toDeck', id: 'bomba', to: 'enemy' }], text: 'Embaralha uma Bomba no baralho inimigo. Quem a comprar sofre 5 de dano.' });
def({ id: 'bomba', name: 'Bomba', cost: 0, type: 'spell', token: true, onDraw: 5, art: '💣', style: 'fire', text: 'Ao ser comprada, causa 5 de dano ao comprador.' });
def({ id: 'coveiro', name: 'Coveiro Soturno', cost: 4, atk: 2, hp: 3, rarity: 'raro', art: '⚰️', bc: [{ k: 'revive' }], text: '**Grito de Guerra:** ressuscita o último lacaio aliado que morreu.' });
def({ id: 'suit_up', name: 'Suit Up', cost: 1, type: 'spell', token: true, art: '🦺', style: 'steel', tgt: 'minion', fx: [{ k: 'buff', atk: 3, hp: 3, to: 'target' }], text: 'Dá +3/+3 a um lacaio.' });
def({ id: 'dino', name: 'Dinossauro', cost: 3, atk: 3, hp: 3, token: true, art: '🦖', text: 'Ficha. Copia o Ataque e a Vida do lacaio transformado.' });
def({ id: 'cabeca', name: 'Cabeça da Hidra', cost: 1, atk: 1, hp: 1, token: true, art: '🐍', text: 'Ficha.' });
def({ id: 'fragmento', name: 'Fragmento de Barro', cost: 1, atk: 2, hp: 2, token: true, kw: ['taunt'], art: '🧱', text: '**Provocar**' });
def({ id: 'golem_dado', name: 'Golem de Dados', cost: 3, atk: 3, hp: 3, token: true, art: '🎲', text: 'Ficha.' });
def({ id: 'giga_chad', name: 'Giga Chad', cost: 4, atk: 1, hp: 7, rarity: 'raro', tr: { turnStart: [{ k: 'buff', atk: 1, hp: 0, to: 'self' }] }, art: '🗿', text: '**Início do turno:** ganha +1 de Ataque.' });
def({ id: 'diego', name: 'Diego Brando', cost: 6, atk: 5, hp: 5, rarity: 'lendário', ab: ['diego'], art: '🦖', refs: ['dino'], text: 'Quando atinge um lacaio inimigo que sobrevive, o transforma em um **Dinossauro** aliado com o mesmo Ataque e Vida.' });
def({ id: 'jotaro', name: 'Jotaro Kujo', cost: 8, atk: 8, hp: 6, rarity: 'lendário', art: '⭐', bcTgt: 'enemyMinion', bc: [{ k: 'buff', atk: -2, hp: 0, to: 'target' }], pw: [{ cost: 7, name: 'Barragem Estelar', fx: [{ k: 'randDmg', n: 1, times: 10 }] }], text: '**Grito de Guerra:** reduz em 2 o Ataque de um lacaio inimigo.\n**Poder (7) – Barragem Estelar:** causa 10 de dano dividido aleatoriamente entre os inimigos.' });
def({ id: 'freddy', name: 'Freddy Fazbear', cost: 5, atk: 5, hp: 4, rarity: 'raro', ab: ['freddy'], art: '🐻', text: 'Ganha +1/+1 cada vez que a mana de um jogador (você ou o inimigo) é reduzida a 0.' });
def({ id: 'roleta', name: 'Roleta Russa', cost: 3, type: 'spell', art: '🔫', style: 'blood', fx: [{ k: 'killRand' }], text: 'Destrói um lacaio **aleatório** em campo (seu ou do inimigo).' });
def({ id: 'troca_maos', name: 'Troca de Mãos', cost: 4, type: 'spell', rarity: 'raro', art: '🤝', style: 'arcane', fx: [{ k: 'handSwap' }], text: 'Você e o inimigo **trocam de mão**.' });
def({ id: 'clone', name: 'Clone', cost: 3, type: 'spell', art: '🧬', style: 'arcane', tgt: 'friendMinion', fx: [{ k: 'cloneM', to: 'target' }], text: 'Invoca uma cópia exata de um lacaio aliado.' });
def({ id: 'dado', name: 'Dado do Destino', cost: 2, type: 'spell', art: '🎲', style: 'arcane', refs: ['golem_dado'], fx: [{ k: 'dice' }], text: 'Rola um dado: **1** 3 de dano ao seu herói; **2** compre 1; **3** +2 de mana; **4** 4 de dano aleatório a um inimigo; **5** invoca um Golem de Dados 3/3; **6** compre 2 e restaure 6 de Vida.' });
def({ id: 'ritual', name: 'Sacrifício Ritual', cost: 1, type: 'spell', art: '🕯️', style: 'shadow', tgt: 'friendMinion', fx: [{ k: 'destroy', to: 'target' }, { k: 'draw', n: 2 }], text: 'Destrói um lacaio aliado e compre 2 cartas.' });
def({ id: 'ladrao', name: 'Ladrão de Cartas', cost: 3, atk: 2, hp: 3, art: '🥷', bc: [{ k: 'pickpocket' }], text: '**Grito de Guerra:** rouba uma carta aleatória da mão do inimigo.' });
def({ id: 'hidra', name: 'Hidra de Lerna', cost: 6, atk: 4, hp: 5, rarity: 'raro', ab: ['hydra'], art: '🐉', refs: ['cabeca'], text: 'Sempre que sofre dano e sobrevive, invoca uma **Cabeça da Hidra** 1/1.' });
def({ id: 'carpideira', name: 'Carpideira', cost: 4, atk: 2, hp: 4, ab: ['carp'], art: '😭', text: 'Sempre que um lacaio aliado morre, ganha +2 de Ataque.' });
def({ id: 'imitador', name: 'Imitador', cost: 4, atk: 1, hp: 1, rarity: 'raro', art: '🎭', bcTgt: 'minion', bc: [{ k: 'mimic', to: 'target' }], text: '**Grito de Guerra:** transforma-se em uma cópia de outro lacaio em campo.' });
def({ id: 'derpina', name: 'Derpina', cost: 2, atk: 2, hp: 3, rarity: 'raro', art: '🤪', bc: [{ k: 'mill' }], text: '**Grito de Guerra:** descarta a carta do topo do baralho inimigo.' });
def({ id: 'carl', name: 'Carl Johnson', cost: 4, atk: 3, hp: 3, rarity: 'raro', art: '🧢', bcTgt: 'enemyMinion', bc: [{ k: 'carl', to: 'target' }], text: '**Grito de Guerra:** reduz a 1 o Ataque de um lacaio inimigo. Ganha +1/+1 para cada ponto de Ataque reduzido.' });
def({ id: 'sonic', name: 'Sonic', cost: 6, atk: 6, hp: 5, rarity: 'raro', kw: ['rush'], ab: ['sonic'], art: '🦔', text: '**Ímpeto**. Sempre que mata um lacaio ao atacar, pode atacar novamente.' });
def({ id: 'mickey', name: 'Mickey', cost: 4, atk: 3, hp: 3, rarity: 'lendário', art: '🐭', bc: [{ k: 'mickey' }], text: '**Grito de Guerra:** compre cartas até ter 6 na mão. Ganha 1 de mana por carta comprada.' });
def({ id: 'saqueador', name: 'Saqueador de Tumbas', cost: 3, atk: 2, hp: 3, art: '⚱️', bc: [{ k: 'graveDiscover' }], text: '**Grito de Guerra:** **Descobrir** um aliado que já morreu.' });
def({ id: 'teto', name: 'Kasane Teto', cost: 2, atk: 2, hp: 3, rarity: 'raro', art: '🥖', refs: ['miku'], tr: { support: [{ k: 'heal', n: 4, to: 'target', ifBoard: 'miku' }, { k: 'heal', n: 2, to: 'target', ifNotBoard: 'miku' }] }, text: '**Suporte:** quando um aliado ataca, restaura 2 de Vida dele (4 se **Hatsune Miku** estiver em campo).' });
def({ id: 'scp173', name: 'SCP-173', cost: 5, atk: 0, hp: 7, rarity: 'raro', art: '👁️', ab: ['noatk'], tr: { enemyAttack: [{ k: 'dmg', n: 5, to: 'target' }], enemySummon: [{ k: 'dmg', n: 5, to: 'target' }] }, text: '**Não pode atacar.** Causa 5 de dano a toda carta inimiga que atacar ou for invocada.' });
def({ id: 'scp049', name: 'SCP-049', cost: 5, atk: 4, hp: 6, rarity: 'lendário', art: '🩺', refs: ['scp049_2'], bcTgt: 'minion', bc: [{ k: 'poison', to: 'target' }], pw: [{ cost: 3, name: 'Toque da Cura', tgt: 'minion', fx: [{ k: 'plague', to: 'target' }] }], text: '**Grito de Guerra:** **Envenena** um lacaio.\n**Poder (3) – Toque da Cura:** **Envenena** um lacaio; se já estiver envenenado, transforma-o em um SCP-049-2 aliado.' });
def({ id: 'scp049_2', name: 'SCP-049-2', cost: 3, atk: 3, hp: 3, token: true, art: '🧟' });
def({ id: 'reciclagem', name: 'Reciclagem', cost: 1, type: 'spell', art: '♻️', style: 'arcane', fx: [{ k: 'recycle' }], text: 'Devolva uma carta da sua mão ao baralho; ela custa 1 a menos quando for comprada. Depois, compre uma carta.' });
def({ id: 'wendigo', name: 'Wendigo', cost: 7, atk: 7, hp: 7, rarity: 'raro', kw: ['wind'], ab: ['wendigo'], art: '🦌', text: '**Fúria de Vento**. Ao matar um lacaio ao atacar, ganha 1 de mana.' });
def({ id: 'coolkid', name: 'Coolkid', cost: 5, atk: 4, hp: 4, rarity: 'raro', kw: ['rush'], ab: ['coolkid'], art: '😎', text: '**Ímpeto**. Ao matar um lacaio ao atacar e sobreviver, invoca uma cópia sua com -1/-1.' });
def({ id: 'pizzaria', name: 'Pizzaria do Freddy', cost: 3, type: 'stadium', art: '🍕', style: 'fire', st: { mana: 12 }, text: 'Enquanto em jogo, o máximo de mana de ambos os jogadores é **12** em vez de 10.' });
def({ id: 'sentinela_eterna', name: 'Sentinela Eterna', cost: 6, atk: 2, hp: 5, rarity: 'raro', kw: ['invul'], art: '🗽', tr: { turnEnd: [{ k: 'dmg', n: 2, to: 'enemyHero' }] }, text: '**Invulnerável**. **Fim de turno:** causa 2 de dano ao herói inimigo.' });
def({ id: 'relojoeiro', name: 'Relojoeiro Sombrio', cost: 3, atk: 2, hp: 3, art: '🕰️', tr: { turnStart: [{ k: 'randDmg', times: 1, n: 1 }] }, text: '**Início do turno:** causa 1 de dano a um inimigo aleatório.' });
def({ id: 'mercador_mist', name: 'Mercador Misterioso', cost: 4, atk: 3, hp: 3, rarity: 'raro', art: '🧳', bc: [{ k: 'discover', type: 'minion', maxCost: 5 }], text: '**Grito de Guerra:** **Descobrir** um lacaio de custo 5 ou menos.' });
def({ id: 'ladino', name: 'Ladino Sorrateiro', cost: 2, atk: 3, hp: 2, art: '🥷', bcTgt: 'any', bcIf: 'combo', bc: [{ k: 'dmg', n: 2, to: 'target', if: 'combo' }], text: '**Combo:** causa 2 de dano a um personagem se você jogou outra carta neste turno.' });
def({ id: 'contrabandista', name: 'Contrabandista', cost: 3, atk: 3, hp: 2, art: '📦', bc: [{ k: 'draw', n: 1, if: 'combo' }], text: '**Combo:** compre uma carta se você jogou outra carta neste turno.' });

/* ------------------------------------------------------------------ heróis */
const HEROES = {
  mago: { cls: 'mago', name: 'Zephyrus , o Arcano Lendário', art: '🧙', blurb: 'Dano direto e controle de gelo.', power: { name: 'Fagulha', icon: '🔥', cost: 2, tgt: 'any', fx: [{ k: 'dmg', n: 1, to: 'target' }], style: 'fire', text: 'Causa 1 de dano a um personagem.' } },
  guerreiro: { cls: 'guerreiro', name: 'Kaelor , o Senhor da Guerra', art: '🦸', blurb: 'Armadura pesada e lacaios brutais.', power: { name: 'Postura Defensiva', icon: '🛡️', cost: 2, fx: [{ k: 'armor', n: 2 }], style: 'steel', text: 'Ganhe 2 de Armadura.' } },
  paladino: { cls: 'paladino', name: 'Caelum , o Guerreiro Sagrado', art: '👸', blurb: 'Enxames de recrutas e bênçãos.', power: { name: 'Reforço', icon: '⚔️', cost: 2, needsSpace: true, fx: [{ k: 'summon', id: 'recruta', n: 1 }], style: 'holy', text: 'Invoca um Recruta 1/1.' } },
  sacerdote: { cls: 'sacerdote', name: 'Elara , a Entidade da Cura', art: '🧝‍♀️', blurb: 'Cura, sombras e controle mental.', power: { name: 'Cura Menor', icon: '💗', cost: 2, tgt: 'any', fx: [{ k: 'heal', n: 2, to: 'target' }], style: 'holy', text: 'Restaura 2 de Vida de um personagem.' } },
};

/* ------------------------------------------------------------------ alvos */
const TGT = {
  any: () => true,
  enemy: (c, s) => c.side !== s,
  friend: (c, s) => c.side === s,
  minion: (c) => !c.isHero,
  friendMinion: (c, s) => !c.isHero && c.side === s,
  enemyMinion: (c, s) => !c.isHero && c.side !== s,
  damagedEnemyMinion: (c, s) => !c.isHero && c.side !== s && c.hp < c.maxHp,
  weakEnemyMinion: (c, s) => !c.isHero && c.side !== s && c.atk <= 3,
  strongEnemyMinion: (c, s) => !c.isHero && c.side !== s && c.atk >= 5,
};

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

const maxCopies = (c) => (c.rarity === 'lendário' ? 1 : 2);
const poolFor = (cls) => Object.values(CARDS).filter((c) => !c.token && (c.cls === cls || c.cls === 'neutro'));

function buildDeck(cls, owned) {
  const lim = (c) => (owned ? Math.min(maxCopies(c), owned[c.id] || 0) : maxCopies(c));
  const all = Object.values(CARDS).filter((c) => !c.token && (!owned || (owned[c.id] || 0) > 0));
  const classCards = shuffle(all.filter((c) => c.cls === cls));
  const neutrals = all.filter((c) => c.cls === 'neutro');
  const deck = [], count = {};
  let stads = 0;
  const add = (c) => { if (!c || deck.length >= 30 || (count[c.id] || 0) >= lim(c)) return false; if (c.type === 'stadium' && stads >= 3) return false; if (c.type === 'stadium') stads++; count[c.id] = (count[c.id] || 0) + 1; deck.push(c.id); return true; };
  classCards.slice(0, 10).forEach((c) => { add(c); add(c); });
  const curve = shuffle([1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6, 7, 8, 1, 2, 3, 4, 5]);
  let i = 0, guard = 0;
  while (deck.length < 30 && guard++ < 600) {
    const want = curve[i++ % curve.length];
    const pool = neutrals.concat(classCards).filter((c) => (count[c.id] || 0) < lim(c));
    pool.sort((a, b) => Math.abs(a.cost - want) - Math.abs(b.cost - want) + (Math.random() - 0.5) * 0.9);
    add(pool[0]);
  }
  return shuffle(deck);
}

/* ------------------------------------------------------------------ jogo */
class Game {
  constructor(opts) {
    this.sim = false;
    this.seq = 1;
    this.events = [];
    this.turn = 0;
    this.active = null;
    this.over = false;
    this.winner = null;
    this.stadium = null;
    this.first = opts.first != null ? opts.first : (Math.random() < 0.5 ? 0 : 1);
    this.players = [0, 1].map((side) => ({
      side, cls: opts.heroes[side],
      hero: { uid: 'H' + side, isHero: true, side, hp: HERO_HP, maxHp: HERO_HP, armor: 0, atk: 0, frozen: false, kw: {} },
      deck: opts.decks && opts.decks[side] ? shuffle(opts.decks[side].slice()) : buildDeck(opts.heroes[side]), hand: [], board: [], mana: 0, maxMana: 0, powerUsed: false, fatigue: 0, grave: [],
    }));
  }

  emit(e) { if (!this.sim) this.events.push(e); }
  nid(p) { return p + this.seq++; }
  me(side) { return this.players[side]; }
  op(side) { return this.players[1 - side]; }

  setup() {
    const f = this.first;
    this.draw(f, 3);
    this.draw(1 - f, 4);
    this.players[1 - f].hand.push({ uid: this.nid('c'), id: 'moeda' });
    this.events.length = 0;
  }

  mulligan(side, idxs) {
    const p = this.players[side];
    const out = [];
    idxs.forEach((i) => {
      const inst = p.hand[i];
      if (!inst || inst.id === 'moeda' || !p.deck.length) return;
      out.push(inst.id);
      p.hand[i] = { uid: this.nid('c'), id: p.deck.pop() };
    });
    p.deck.push(...out);
    shuffle(p.deck);
    this.events.length = 0;
  }

  aiMulligan(side) {
    const idx = [];
    this.players[side].hand.forEach((h, i) => { if (h.id !== 'moeda' && CARDS[h.id].cost >= 4) idx.push(i); });
    this.mulligan(side, idx);
  }

  chars() { const o = []; for (const p of this.players) { o.push(p.hero); for (const m of p.board) o.push(m); } return o; }
  getChar(uid) {
    if (uid === 'H0') return this.players[0].hero;
    if (uid === 'H1') return this.players[1].hero;
    for (const p of this.players) for (const m of p.board) if (m.uid === uid) return m;
    return null;
  }

  /* ----- condições, auras e estádio ----- */
  manaCap() { return this.stCard().mana || MAX_MANA; }
  costOf(inst) { return Math.max(0, CARDS[inst.id].cost + (inst.cm || 0)); }
  stCard() { return this.stadium ? (CARDS[this.stadium.id].st || {}) : {}; }
  isConf(m) { return !!m && !m.isHero && (m.conf > 0 || !!this.stCard().conf); }
  hasNeg(m) { return !!(m.frozen || this.isConf(m) || m.bleed || m.burn > 0 || m.pois); }
  manaCheck(side, before) {
    if (before > 0 && this.players[side].mana === 0) {
      for (const s2 of [0, 1]) for (const m of this.players[s2].board) {
        if (this.hasAb(m, 'freddy') && !m.dead) { m.atk++; m.hp++; m.maxHp++; this.emit({ t: 'buff', uid: m.uid, atk: m.atk, hp: m.hp, maxHp: m.maxHp, fx: 'freddy' }); }
      }
    }
  }
  hasAb(m, k) { return !m.silenced && !!(m.ab && m.ab[k]); }
  addStatus(t, k) {
    if (!t || t.isHero || t.dead) return;
    if (k === 'conf') t.conf = 1; else if (k === 'burn') t.burn = 3; else t[k] = true;
    this.emit({ t: 'status', uid: t.uid, k, on: true });
  }
  cleanse(m, all) {
    if (!m || m.isHero) return;
    for (const k of (all ? ['conf', 'bleed', 'burn', 'pois'] : ['bleed', 'burn', 'pois'])) {
      if (m[k]) { m[k] = (k === 'conf' || k === 'burn') ? 0 : false; this.emit({ t: 'status', uid: m.uid, k, on: false }); }
    }
  }
  refreshAuras() {
    const st = this.stCard();
    for (const p of this.players) {
      const pom = p.board.length >= 3 && p.board.some((m) => this.hasAb(m, 'pomni'));
      for (const m of p.board) {
        const wa = pom ? 1 : 0, wh = (pom ? 1 : 0) + (st.hp || 0);
        const da = wa - (m.aA || 0), dh = wh - (m.aH || 0);
        if (!da && !dh) continue;
        m.aA = wa; m.aH = wh; m.atk += da; m.maxHp += dh;
        if (dh > 0) m.hp += dh; else m.hp = Math.min(m.hp, m.maxHp);
        this.emit({ t: 'buff', uid: m.uid, atk: m.atk, hp: m.hp, maxHp: m.maxHp, aura: true });
      }
    }
  }
  setStadium(side, id) {
    const old = this.stadium;
    this.stadium = { id, side, uid: this.nid('s') };
    this.emit({ t: 'stadium', side, id, old: old ? old.id : null });
    const cap = this.manaCap();
    for (const q of this.players) { if (q.maxMana > cap) q.maxMana = cap; if (q.mana > cap) q.mana = cap; }
    this.refreshAuras();
  }
  validTargets(side, spec) {
    const f = TGT[spec] || TGT.any;
    return this.chars().filter((c) => !c.dead && f(c, side));
  }

  /* ----- cartas ----- */
  draw(side, n) {
    const p = this.players[side];
    for (let i = 0; i < n; i++) {
      if (!p.deck.length) {
        p.fatigue++;
        this.emit({ t: 'fatigue', side, n: p.fatigue });
        this.damage(p.hero, p.fatigue, null);
        continue;
      }
      const id = p.deck.pop();
      if (CARDS[id].onDraw) { this.emit({ t: 'bomb', side, id, n: CARDS[id].onDraw }); this.damage(p.hero, CARDS[id].onDraw, null); continue; }
      if (p.hand.length >= MAX_HAND) { this.emit({ t: 'burn', side, id }); continue; }
      const inst = { uid: this.nid('c'), id };
      if (p.disc && p.disc[id] > 0) { p.disc[id]--; inst.cm = -1; }
      p.hand.push(inst);
      this.emit({ t: 'draw', side, uid: inst.uid, id });
    }
  }

  playable(side, idx) {
    if (this.over || this.pending || this.active !== side) return false;
    const p = this.players[side], inst = p.hand[idx];
    if (!inst) return false;
    const c = CARDS[inst.id];
    if (p.mana < this.costOf(inst)) return false;
    if (c.type === 'minion' && p.board.length >= MAX_BOARD) return false;
    if (c.type === 'spell' && c.tgt && !this.validTargets(side, c.tgt).length) return false;
    if (c.needsSpace && p.board.length >= MAX_BOARD) return false;
    if (c.type === 'stadium' && this.stadium && this.stadium.id === c.id) return false;
    return true;
  }

  playReason(side, idx) {
    const p = this.players[side], inst = p.hand[idx];
    if (!inst) return '';
    const c = CARDS[inst.id];
    if (p.mana < this.costOf(inst)) return 'Mana insuficiente';
    if ((c.type === 'minion' || c.needsSpace) && p.board.length >= MAX_BOARD) return 'Seu campo está cheio';
    if (c.type === 'spell' && c.tgt && !this.validTargets(side, c.tgt).length) return 'Sem alvos válidos';
    if (c.type === 'stadium' && this.stadium && this.stadium.id === c.id) return 'Esse Estádio já está em jogo';
    return '';
  }

  targetSpec(c, side) {
    if (c.type === 'spell') return c.tgt;
    if (c.bcIf === 'combo' && !(side != null && (this.players[side].played || 0) > 0)) return null;
    return c.bcTgt;
  }

  play(side, idx, target, pos) {
    if (!this.playable(side, idx)) return false;
    const p = this.players[side], inst = p.hand[idx], c = CARDS[inst.id];
    const spec = this.targetSpec(c, side);
    if (spec) {
      const vt = this.validTargets(side, spec);
      if (vt.length) { if (!vt.some((t) => t.uid === target)) return false; } else target = null;
    } else target = null;
    const mb = p.mana; p.mana -= this.costOf(inst); this.manaCheck(side, mb);
    p.hand.splice(idx, 1);
    this.comboNow = (p.played || 0) > 0;
    this.emit({ t: 'play', side, uid: inst.uid, id: c.id, target });
    if (c.type === 'minion') {
      const m = this.summon(side, c.id, pos);
      if (c.bc) this.runFx(side, c.bc, { target, src: m });
    } else if (c.type === 'stadium') {
      this.setStadium(side, c.id);
      if (c.fx) this.runFx(side, c.fx, { target: null, src: null });
    } else {
      this.runFx(side, c.fx, { target, src: null });
    }
    p.played = (p.played || 0) + 1; this.comboNow = false;
    this.resolve();
    return true;
  }

  makeMinion(id, side) {
    const c = CARDS[id];
    const kw = { taunt: false, charge: false, rush: false, shield: false, wind: false, life: false, invul: false };
    c.kw.forEach((k) => { kw[k] = true; });
    return { uid: this.nid('m'), id, side, isHero: false, name: c.name, atk: c.atk, hp: c.hp, maxHp: c.hp, kw, sick: true, attacks: 0, frozen: false, dead: false, silenced: false, conf: 0, burn: 0, bleed: false, pois: false, ab: (c.ab || []).reduce((o, k) => { o[k] = 1; return o; }, {}), dr: c.dr || null, aA: 0, aH: 0, pw: c.pw ? c.pw.slice() : [], pwUsed: [] };
  }

  fireTr(m, k, target) {
    if (!m || m.silenced || m.dead || m.hp <= 0) return;
    const fx = CARDS[m.id].tr && CARDS[m.id].tr[k];
    if (!fx) return;
    this.emit({ t: 'trigger', uid: m.uid, k });
    this.runFx(m.side, fx, { src: m, target: target || null });
  }

  summon(side, id, pos) {
    const p = this.players[side];
    if (p.board.length >= MAX_BOARD) return null;
    const m = this.makeMinion(id, side);
    if (pos == null || pos > p.board.length) pos = p.board.length;
    if (pos < 0) pos = 0;
    p.board.splice(pos, 0, m);
    this.emit({ t: 'summon', side, uid: m.uid, id, pos, atk: m.atk, hp: m.hp, maxHp: m.maxHp });
    this.refreshAuras();
    for (const o of this.players[1 - side].board.slice()) this.fireTr(o, 'enemySummon', m.uid);
    return m;
  }

  fxTargets(side, to, ctx) {
    const me = this.players[side], op = this.players[1 - side];
    switch (to) {
      case 'target': { const t = ctx.target ? this.getChar(ctx.target) : null; return t && !t.dead ? [t] : []; }
      case 'enemyHero': return [op.hero];
      case 'ownHero': return [me.hero];
      case 'self': return ctx.src ? [ctx.src] : [];
      case 'allEnemyMinions': return op.board.slice();
      case 'allFriendMinions': return me.board.filter((m) => m !== ctx.src);
      case 'allEnemies': return [...op.board, op.hero];
      case 'allFriends': return [...me.board, me.hero];
      case 'noobs': return me.board.filter((m) => m.id === 'noob');
      default: return [];
    }
  }

  runFx(side, fxs, ctx) {
    const me = this.players[side], op = this.players[1 - side];
    for (const f of fxs) {
      if (f.if === 'stadium' && !this.stadium) continue;
      if (f.if === 'combo' && !this.comboNow) continue;
      if (f.ifBoard && !me.board.some((x) => x.id === f.ifBoard && !x.dead)) continue;
      if (f.ifNotBoard && me.board.some((x) => x.id === f.ifNotBoard && !x.dead)) continue;
      switch (f.k) {
        case 'randDmg':
          for (let i = 0; i < f.times; i++) {
            const pool = [...op.board, op.hero].filter((x) => x.hp > 0);
            if (!pool.length) break;
            this.damage(pool[Math.floor(Math.random() * pool.length)], f.n, ctx.src);
          }
          break;
        case 'silence':
          for (const t of this.fxTargets(side, f.to, ctx)) {
            if (t.isHero) continue;
            for (const k in t.kw) t.kw[k] = false;
            t.frozen = false; t.silenced = true;
            this.cleanse(t, true);
            this.emit({ t: 'silence', uid: t.uid });
          }
          break;
        case 'transform':
          for (const t of this.fxTargets(side, f.to, ctx)) {
            if (t.isHero) continue;
            const nc = CARDS[f.id];
            t.id = f.id; t.name = nc.name; t.atk = nc.atk; t.hp = nc.hp; t.maxHp = nc.hp;
            t.kw = { taunt: false, charge: false, rush: false, shield: false, wind: false, life: false, invul: false };
            nc.kw.forEach((k) => { t.kw[k] = true; });
            t.frozen = false; t.silenced = false; t.aA = 0; t.aH = 0; t.conf = 0; t.burn = 0; t.bleed = false; t.pois = false;
            t.ab = (nc.ab || []).reduce((o, k) => { o[k] = 1; return o; }, {}); t.dr = nc.dr || null; t.pw = nc.pw ? nc.pw.slice() : []; t.pwUsed = [];
            this.emit({ t: 'transform', uid: t.uid, id: f.id });
          }
          break;
        case 'give': {
          if (me.hand.length < MAX_HAND) {
            const inst = { uid: this.nid('c'), id: f.id };
            me.hand.push(inst);
            this.emit({ t: 'draw', side, uid: inst.uid, id: inst.id });
          }
          break;
        }
        case 'dmg': {
          const n = f.n === 'armor' ? me.hero.armor : f.n;
          for (const t of this.fxTargets(side, f.to, ctx)) this.damage(t, n, ctx.src);
          break;
        }
        case 'heal': { const hn = f.n === 'cnt' ? me.board.length : f.n; for (const t of this.fxTargets(side, f.to, ctx)) this.heal(t, hn); break; }
        case 'manaDrain': op.drain = (op.drain || 0) + f.n; this.emit({ t: 'mana', side }); break;
        case 'buffRand': {
          const pool = me.board.filter((x) => x.hp > 0);
          if (!pool.length) break;
          const t = pool[Math.floor(Math.random() * pool.length)];
          t.atk = Math.max(0, t.atk + (f.atk || 0)); t.hp += (f.hp || 0); t.maxHp += (f.hp || 0);
          this.emit({ t: 'buff', uid: t.uid, atk: t.atk, hp: t.hp, maxHp: t.maxHp });
          break;
        }
        case 'plague':
          for (const t of this.fxTargets(side, f.to, ctx)) {
            if (t.isHero || t.dead) continue;
            if (!t.pois) { this.addStatus(t, 'pois'); continue; }
            if (t.side !== side) { if (me.board.length >= MAX_BOARD) continue; this.runFx(side, [{ k: 'steal', to: 'target' }], { target: t.uid, src: ctx.src }); }
            this.runFx(side, [{ k: 'transform', id: 'scp049_2', to: 'target' }], { target: t.uid, src: ctx.src });
          }
          break;
        case 'recycle': {
          const hand = me.hand.filter((h) => h.id !== 'moeda');
          if (!hand.length) { this.draw(side, 1); break; }
          const opts = hand.map((h) => h.id), uids = hand.map((h) => h.uid);
          if (this.manual && this.manual.includes(side)) { this.pending = { side, opts, uids, mode: 'recycle' }; this.emit({ t: 'discover', side, opts, mode: 'recycle' }); }
          else { let bi = 0; opts.forEach((id, i) => { if (CARDS[id].cost > CARDS[opts[bi]].cost) bi = i; }); this.resolveSeen(side, 'recycle', opts, bi, { uids }); }
          break;
        }
        case 'draw': this.draw(side, f.n); break;
        case 'armor': me.hero.armor += f.n; this.emit({ t: 'armor', uid: me.hero.uid, side, armor: me.hero.armor, n: f.n }); break;
        case 'buff':
          for (const t of this.fxTargets(side, f.to, ctx)) {
            if (t.isHero) continue;
            t.atk = Math.max(0, t.atk + f.atk); t.hp += f.hp; t.maxHp += f.hp;
            this.emit({ t: 'buff', uid: t.uid, atk: t.atk, hp: t.hp, maxHp: t.maxHp });
          }
          break;
        case 'shield':
          for (const t of this.fxTargets(side, f.to, ctx)) { if (t.isHero) continue; t.kw.shield = true; this.emit({ t: 'shieldGain', uid: t.uid }); }
          break;
        case 'freeze':
          for (const t of this.fxTargets(side, f.to, ctx)) { if (t.isHero) continue; t.frozen = true; this.emit({ t: 'freeze', uid: t.uid }); }
          break;
        case 'destroy':
          for (const t of this.fxTargets(side, f.to, ctx)) { if (t.isHero) continue; t.hp = 0; this.emit({ t: 'doom', uid: t.uid }); }
          break;
        case 'steal':
          for (const t of this.fxTargets(side, f.to, ctx)) {
            if (t.isHero || me.board.length >= MAX_BOARD) continue;
            const from = this.players[t.side];
            from.board.splice(from.board.indexOf(t), 1);
            t.side = side; t.sick = true; t.attacks = 0; t.frozen = false;
            me.board.push(t);
            this.emit({ t: 'steal', uid: t.uid, side, pos: me.board.length - 1 });
          }
          break;
        case 'summon': for (let i = 0; i < f.n; i++) this.summon(side, f.id, me.board.length); break;
        case 'setHp':
          for (const t of this.fxTargets(side, f.to, ctx)) { if (t.hp > f.n) { t.hp = f.n; this.emit({ t: 'setHp', uid: t.uid, side: t.side, hp: t.hp }); } }
          break;
        case 'mana': me.mana = Math.min(this.manaCap(), me.mana + f.n); this.emit({ t: 'mana', side }); break;
        case 'confuse': case 'bleed': case 'burn': case 'poison': {
          const key = { confuse: 'conf', bleed: 'bleed', burn: 'burn', poison: 'pois' }[f.k];
          let n = 0;
          for (const t of this.fxTargets(side, f.to, ctx)) { if (t.isHero) continue; this.addStatus(t, key); n++; }
          if (f.gain && ctx.src && n) {
            const s = ctx.src; s.atk += f.gain.atk * n; s.hp += f.gain.hp * n; s.maxHp += f.gain.hp * n;
            this.emit({ t: 'buff', uid: s.uid, atk: s.atk, hp: s.hp, maxHp: s.maxHp });
          }
          break;
        }
        case 'bounce':
          for (const t of this.fxTargets(side, f.to, ctx)) {
            if (t.isHero) continue;
            const owner = this.players[t.side], i = owner.board.indexOf(t);
            if (i < 0) continue;
            owner.board.splice(i, 1); t.dead = true;
            owner.deck.splice(Math.floor(Math.random() * (owner.deck.length + 1)), 0, t.id);
            this.emit({ t: 'bounce', uid: t.uid, side: t.side });
          }
          break;
        case 'drawType':
          for (let i = 0; i < (f.n || 1); i++) {
            let idx = -1;
            for (let j = me.deck.length - 1; j >= 0; j--) if (CARDS[me.deck[j]].type === f.type) { idx = j; break; }
            if (idx < 0) { this.emit({ t: 'noCard', side }); break; }
            const id = me.deck.splice(idx, 1)[0];
            if (me.hand.length >= MAX_HAND) { this.emit({ t: 'burn', side, id }); continue; }
            const inst = { uid: this.nid('c'), id };
            me.hand.push(inst);
            this.emit({ t: 'draw', side, uid: inst.uid, id });
          }
          break;
        case 'toDeck': {
          const dk = f.to === 'enemy' ? op : me, ds = f.to === 'enemy' ? 1 - side : side;
          dk.deck.splice(Math.floor(Math.random() * (dk.deck.length + 1)), 0, f.id);
          this.emit({ t: 'toDeck', side: ds, id: f.id, uid: ctx.src ? ctx.src.uid : null });
          break;
        }
        case 'mill': {
          if (!op.deck.length) { this.emit({ t: 'noCard', side, msg: 'O baralho inimigo está vazio' }); break; }
          const id = op.deck.pop(); this.emit({ t: 'burn', side: 1 - side, id });
          break;
        }
        case 'carl':
          for (const t of this.fxTargets(side, f.to, ctx)) {
            if (t.isHero || !ctx.src || t.atk <= 1) continue;
            const d = t.atk - 1; t.atk = 1;
            this.emit({ t: 'buff', uid: t.uid, atk: t.atk, hp: t.hp, maxHp: t.maxHp });
            ctx.src.atk += d; ctx.src.hp += d; ctx.src.maxHp += d;
            this.emit({ t: 'buff', uid: ctx.src.uid, atk: ctx.src.atk, hp: ctx.src.hp, maxHp: ctx.src.maxHp });
          }
          break;
        case 'mickey': {
          let n = 0;
          while (me.hand.length < 6 && me.deck.length) { this.draw(side, 1); me.mana = Math.min(this.manaCap(), me.mana + 1); n++; }
          if (n) this.emit({ t: 'mana', side });
          break;
        }
        case 'graveDiscover': {
          const ids = [...new Set((me.grave || []).slice().reverse())].slice(0, 3);
          if (!ids.length) { this.emit({ t: 'noCard', side, msg: 'Nenhum aliado caiu ainda' }); break; }
          this.runFx(side, [{ k: 'discover', ids }], ctx);
          break;
        }
        case 'dino':
          for (const t of this.fxTargets(side, f.to, ctx)) {
            if (t.isHero) continue;
            const at = t.atk, hh = t.hp, mh = t.maxHp;
            this.runFx(side, [{ k: 'transform', id: 'dino', to: 'target' }], { target: t.uid, src: ctx.src });
            t.atk = at; t.hp = hh; t.maxHp = Math.max(hh, mh);
            this.emit({ t: 'buff', uid: t.uid, atk: t.atk, hp: t.hp, maxHp: t.maxHp });
          }
          break;
        case 'killRand': {
          const pool = [...me.board, ...op.board].filter((m) => m.hp > 0 && m !== ctx.src);
          if (!pool.length) { this.emit({ t: 'noCard', side, msg: 'Nenhum lacaio em campo' }); break; }
          const t = pool[Math.floor(Math.random() * pool.length)];
          t.hp = 0; this.emit({ t: 'doom', uid: t.uid });
          break;
        }
        case 'wipe':
          for (const m of [...me.board, ...op.board]) if (m !== ctx.src && m.hp > 0) { m.hp = 0; this.emit({ t: 'doom', uid: m.uid }); }
          break;
        case 'handSwap': {
          const a = me.hand; me.hand = op.hand; op.hand = a;
          this.emit({ t: 'handSwap', side, msg: 'As mãos foram trocadas!' });
          break;
        }
        case 'pickpocket': {
          if (!op.hand.length) { this.emit({ t: 'noCard', side, msg: 'O rival não tem cartas na mão' }); break; }
          const i = Math.floor(Math.random() * op.hand.length), card = op.hand.splice(i, 1)[0];
          if (me.hand.length >= MAX_HAND) { this.emit({ t: 'handSwap', side, msg: 'Mão cheia: a carta roubada foi destruída' }); break; }
          me.hand.push(card);
          this.emit({ t: 'handSwap', side, msg: 'Uma carta foi roubada!' });
          break;
        }
        case 'cloneM':
          for (const t of this.fxTargets(side, f.to, ctx)) {
            if (t.isHero) continue;
            const c2 = this.summon(side, t.id, me.board.indexOf(t) + 1);
            if (c2) { c2.atk = t.atk; c2.hp = t.hp; c2.maxHp = t.maxHp; c2.kw = Object.assign({}, t.kw); this.emit({ t: 'buff', uid: c2.uid, atk: c2.atk, hp: c2.hp, maxHp: c2.maxHp }); }
          }
          break;
        case 'mimic': {
          const src = ctx.src;
          for (const t of this.fxTargets(side, f.to, ctx)) {
            if (t.isHero || !src || t === src) continue;
            const at = t.atk, hh = t.hp, mh = t.maxHp, id = t.id, kw = Object.assign({}, t.kw);
            this.runFx(side, [{ k: 'transform', id, to: 'self' }], { src, target: null });
            src.atk = at; src.hp = hh; src.maxHp = mh; src.kw = kw;
            this.emit({ t: 'buff', uid: src.uid, atk: src.atk, hp: src.hp, maxHp: src.maxHp });
          }
          break;
        }
        case 'dice': {
          const n = 1 + Math.floor(Math.random() * 6);
          this.emit({ t: 'dice', side, n });
          if (n === 1) this.damage(me.hero, 3, null);
          else if (n === 2) this.draw(side, 1);
          else if (n === 3) { me.mana = Math.min(this.manaCap(), me.mana + 2); this.emit({ t: 'mana', side }); }
          else if (n === 4) { const pool = [...op.board, op.hero].filter((x) => x.hp > 0); this.damage(pool[Math.floor(Math.random() * pool.length)], 4, null); }
          else if (n === 5) { this.summon(side, 'golem_dado', me.board.length); }
          else { this.draw(side, 2); this.heal(me.hero, 6); }
          break;
        }
        case 'omen': case 'oracle': {
          const dk = f.k === 'omen' ? op : me, n = Math.min(3, dk.deck.length);
          if (!n) { this.emit({ t: 'noCard', side }); break; }
          const opts = dk.deck.slice(-n).reverse();
          if (this.manual && this.manual.includes(side)) { this.pending = { side, opts, mode: f.k }; this.emit({ t: 'discover', side, opts, mode: f.k }); }
          else {
            const val = (id) => CARDS[id].cost + (CARDS[id].rarity === 'raro' ? 2 : 0);
            const best = opts.map((id, i) => [val(id), i]).sort((a, b) => (f.k === 'omen' ? b[0] - a[0] : b[0] - a[0]))[0][1];
            this.resolveSeen(side, f.k, opts, best);
          }
          break;
        }
        case 'swap':
          for (const t of this.fxTargets(side, f.to, ctx)) {
            if (t.isHero) continue;
            const a = t.atk; t.atk = Math.max(0, t.hp); t.hp = a; t.maxHp = a;
            this.emit({ t: 'buff', uid: t.uid, atk: t.atk, hp: t.hp, maxHp: t.maxHp });
          }
          break;
        case 'tide':
          for (const s2 of [0, 1]) {
            const ow = this.players[s2];
            for (const t of ow.board.slice()) {
              ow.board.splice(ow.board.indexOf(t), 1); t.dead = true;
              this.emit({ t: 'bounce', uid: t.uid, side: s2, hand: true });
              if (ow.hand.length >= MAX_HAND) this.emit({ t: 'burn', side: s2, id: t.id });
              else { const inst = { uid: this.nid('c'), id: t.id }; ow.hand.push(inst); this.emit({ t: 'draw', side: s2, uid: inst.uid, id: t.id }); }
            }
          }
          this.refreshAuras();
          break;
        case 'duel': {
          const src = ctx.src, foes = op.board.filter((m) => m.hp > 0);
          if (!src || !foes.length) break;
          const t = foes[Math.floor(Math.random() * foes.length)], a = src.atk, b = t.atk;
          this.damage(t, a, src); this.damage(src, b, t);
          break;
        }
        case 'revive': {
          const gv = me.grave || [];
          if (!gv.length) { this.emit({ t: 'noCard', side }); break; }
          const id = gv.pop();
          this.summon(side, id, me.board.length);
          break;
        }
        case 'discover': {
          const pool = f.ids ? f.ids.map((x) => CARDS[x]) : shuffle(poolFor(me.cls).filter((c) => (!f.type || c.type === f.type) && (f.maxCost == null || c.cost <= f.maxCost))).slice(0, 3);
          if (!pool.length) break;
          const opts = pool.map((c) => c.id);
          if (this.manual && this.manual.includes(side)) { this.pending = { side, opts }; this.emit({ t: 'discover', side, opts }); }
          else this.giveCard(side, opts.slice().sort((a, b) => CARDS[b].cost - CARDS[a].cost)[0]);
          break;
        }
        case 'copy': {
          const src = ctx.src; if (!src) break;
          for (const t of this.fxTargets(side, f.to, ctx)) {
            if (t.isHero || t === src) continue;
            const c2 = CARDS[t.id];
            if (!t.silenced) {
              for (const k in t.kw) if (t.kw[k]) src.kw[k] = true;
              for (const k in (t.ab || {})) src.ab[k] = 1;
              const dr = t.dr || c2.dr; if (dr) src.dr = (src.dr || []).concat(dr);
              if (t.pw && t.pw.length) src.pw = (src.pw || []).concat(t.pw);
            }
            this.emit({ t: 'copy', uid: src.uid, from: t.uid });
            if (!t.silenced && c2.bc) {
              let tg = null;
              if (c2.bcTgt) {
                const hostile = c2.bc.some((x) => ['dmg', 'freeze', 'destroy', 'steal', 'poison', 'burn', 'bleed', 'confuse'].includes(x.k));
                let vt = this.validTargets(side, c2.bcTgt).filter((x) => x !== src);
                const pref = vt.filter((x) => hostile ? x.side !== side : x.side === side);
                if (pref.length) vt = pref;
                if (vt.length) tg = vt[Math.floor(Math.random() * vt.length)].uid;
              }
              this.runFx(side, c2.bc, { target: tg, src });
            }
          }
          break;
        }
      }
    }
    this.refreshAuras();
  }

  damage(ch, n, src) {
    if (n <= 0 || ch.dead) return 0;
    if (!ch.isHero && ch.kw.invul) { this.emit({ t: 'invul', uid: ch.uid }); return 0; }
    if (!ch.isHero && ch.kw.shield) { ch.kw.shield = false; this.emit({ t: 'shieldPop', uid: ch.uid }); return 0; }
    const dealt = n;
    if (ch.isHero && ch.armor > 0) {
      const a = Math.min(ch.armor, n);
      ch.armor -= a; n -= a;
      this.emit({ t: 'armor', uid: ch.uid, side: ch.side, armor: ch.armor, n: -a });
    }
    ch.hp -= n;
    this.emit({ t: 'dmg', uid: ch.uid, n: dealt, hp: ch.hp, side: ch.side, hero: !!ch.isHero });
    if (src && src.kw && src.kw.life) this.heal(this.players[src.side].hero, dealt);
    if (!ch.isHero && ch.hp > 0) {
      if (this.hasAb(ch, 'rage')) { ch.atk++; this.emit({ t: 'buff', uid: ch.uid, atk: ch.atk, hp: ch.hp, maxHp: ch.maxHp }); }
      if (this.hasAb(ch, 'hydra')) this.summon(ch.side, 'cabeca', this.players[ch.side].board.indexOf(ch) + 1);
    }
    return dealt;
  }

  heal(ch, n) {
    if (ch.dead) return;
    if (n > 0) this.cleanse(ch, false);
    const a = Math.min(n, ch.maxHp - ch.hp);
    if (a <= 0) return;
    ch.hp += a;
    this.emit({ t: 'heal', uid: ch.uid, n: a, hp: ch.hp, side: ch.side, hero: !!ch.isHero });
  }

  resolve() {
    let guard = 0;
    while (guard++ < 40) {
      const dead = [];
      const order = this.active === 1 ? [1, 0] : [0, 1];
      for (const s of order) for (const m of this.players[s].board) if (m.hp <= 0) dead.push(m);
      if (!dead.length) break;
      for (const m of dead) {
        const b = this.players[m.side].board;
        b.splice(b.indexOf(m), 1);
        m.dead = true;
        if (!CARDS[m.id].token) { const gp = this.players[m.side]; (gp.grave = gp.grave || []).push(m.id); }
        this.emit({ t: 'death', uid: m.uid, side: m.side });
      }
      for (const m of dead) for (const o of this.players[m.side].board) {
        if (this.hasAb(o, 'carp') && o.hp > 0) { o.atk += 2; this.emit({ t: 'buff', uid: o.uid, atk: o.atk, hp: o.hp, maxHp: o.maxHp }); }
      }
      this.refreshAuras();
      for (const m of dead) { if (m.dr && !m.silenced) this.runFx(m.side, m.dr, { src: m, target: null }); }
    }
    this.checkOver();
  }

  checkOver() {
    if (this.over) return;
    const a = this.players[0].hero.hp <= 0, b = this.players[1].hero.hp <= 0;
    if (a || b) {
      this.over = true;
      this.winner = a && b ? -1 : (a ? 1 : 0);
      this.emit({ t: 'over', winner: this.winner });
    }
  }

  /* ----- turnos ----- */
  beginTurn(side) {
    const p = this.players[side];
    this.turn++;
    this.active = side;
    p.maxMana = Math.min(this.manaCap(), p.maxMana + 1);
    p.mana = Math.max(0, p.maxMana - (p.drain || 0)); p.drain = 0;
    p.powerUsed = false; p.played = 0;
    p.board.forEach((m) => { m.sick = false; m.attacks = 0; m.pwUsed = []; });
    this.emit({ t: 'turn', side, turn: this.turn });
    for (const m of p.board.slice()) {
      if (m.burn > 0) { this.emit({ t: 'tick', uid: m.uid, k: 'burn' }); this.damage(m, 1, null); m.burn--; if (!m.burn) this.emit({ t: 'status', uid: m.uid, k: 'burn', on: false }); }
      if (m.pois && m.hp > 0) { this.emit({ t: 'tick', uid: m.uid, k: 'pois' }); this.damage(m, 1, null); }
    }
    const tk = this.stCard().tick;
    if (tk) {
      this.emit({ t: 'stadiumTick', id: this.stadium.id });
      if (tk === 'burnRand') { const pool = p.board.filter((m) => !(m.burn > 0)); if (pool.length) this.addStatus(pool[Math.floor(Math.random() * pool.length)], 'burn'); }
      if (tk === 'heal1') { for (const m of p.board.slice()) this.heal(m, 1); this.heal(p.hero, 1); }
    }
    for (const m of p.board.slice()) this.fireTr(m, 'turnStart');
    this.draw(side, 1);
    this.resolve();
  }

  endTurn(side) {
    if (this.pending) return false;
    for (const m of this.players[side].board.slice()) this.fireTr(m, 'turnEnd');
    this.resolve();
    this.players[side].board.forEach((m) => { m.frozen = false; if (m.conf > 0) { m.conf = 0; this.emit({ t: 'status', uid: m.uid, k: 'conf', on: false }); } });
    this.emit({ t: 'endTurn', side });
  }

  /* ----- combate ----- */
  canAttackNow(side, uid) {
    const m = this.getChar(uid);
    if (!m || m.isHero || m.side !== side || this.active !== side || this.over || this.pending || m.dead) return false;
    if (m.frozen || m.atk <= 0 || this.hasAb(m, 'noatk')) return false;
    if (m.attacks >= (m.kw.wind ? 2 : 1)) return false;
    if (m.sick && !m.kw.charge && !m.kw.rush) return false;
    return this.attackTargets(side, uid).length > 0;
  }

  attackTargets(side, uid) {
    const m = this.getChar(uid);
    if (!m) return [];
    const enemy = this.players[1 - side];
    const taunts = enemy.board.filter((x) => x.kw.taunt);
    if (taunts.length) return taunts;
    const list = enemy.board.slice();
    const rushOnly = m.sick && !m.kw.charge && m.kw.rush;
    if (!rushOnly) list.push(enemy.hero);
    return list;
  }

  attack(side, aUid, dUid) {
    if (!this.canAttackNow(side, aUid)) return false;
    const a = this.getChar(aUid), d = this.getChar(dUid);
    if (!d || !this.attackTargets(side, aUid).includes(d)) return false;
    a.attacks++;
    this.emit({ t: 'attack', a: aUid, d: dUid });
    for (const o of this.players[a.side].board.slice()) if (o !== a) this.fireTr(o, 'support', a.uid);
    for (const o of this.players[1 - a.side].board.slice()) this.fireTr(o, 'enemyAttack', a.uid);
    if (a.hp <= 0) { this.resolve(); return true; }
    if (!this.sim && this.isConf(a) && Math.random() < 0.5) {
      this.emit({ t: 'miss', a: aUid, d: dUid });
    } else {
      let da = a.atk;
      const dd = d.isHero ? 0 : d.atk;
      if (!d.isHero && this.hasAb(a, 'jeff')) { if (this.hasNeg(d)) da += 2; else this.addStatus(d, 'bleed'); }
      this.damage(d, da, a);
      if (dd > 0) this.damage(a, dd, d);
      if (!d.isHero && d.hp <= 0 && a.hp > 0 && this.hasAb(a, 'sonic')) { a.attacks = Math.max(0, a.attacks - 1); this.emit({ t: 'buff', uid: a.uid, atk: a.atk, hp: a.hp, maxHp: a.maxHp, fx: 'sonic' }); }
      if (!d.isHero && d.hp <= 0 && this.hasAb(a, 'wendigo')) { const q = this.players[a.side]; q.mana = Math.min(this.manaCap(), q.mana + 1); this.emit({ t: 'mana', side: a.side }); }
      if (!d.isHero && d.hp <= 0 && a.hp > 0 && this.hasAb(a, 'coolkid') && a.maxHp > 1 && this.players[a.side].board.length < MAX_BOARD) {
        const m2 = this.summon(a.side, a.id, this.players[a.side].board.indexOf(a) + 1);
        if (m2) { m2.atk = Math.max(0, a.atk - 1); m2.hp = m2.maxHp = a.maxHp - 1; this.emit({ t: 'buff', uid: m2.uid, atk: m2.atk, hp: m2.hp, maxHp: m2.maxHp }); }
      }
      if (!d.isHero && !d.dead && d.hp > 0 && a.hp > 0 && this.hasAb(a, 'diego') && this.players[a.side].board.length < MAX_BOARD) {
        this.runFx(a.side, [{ k: 'steal', to: 'target' }, { k: 'dino', to: 'target' }], { target: d.uid, src: a });
      }
    }
    if (a.hp > 0 && a.bleed) { this.emit({ t: 'tick', uid: a.uid, k: 'bleed' }); this.damage(a, 1, null); }
    this.resolve();
    return true;
  }

  /* ----- poder heroico ----- */
  heroPower(side) { return HEROES[this.players[side].cls].power; }
  canPower(side) {
    if (this.over || this.pending || this.active !== side) return false;
    const p = this.players[side], hp = this.heroPower(side);
    if (p.powerUsed || p.mana < hp.cost) return false;
    if (hp.needsSpace && p.board.length >= MAX_BOARD) return false;
    return true;
  }
  usePower(side, target) {
    if (!this.canPower(side)) return false;
    const p = this.players[side], hp = this.heroPower(side);
    if (hp.tgt && !this.validTargets(side, hp.tgt).some((t) => t.uid === target)) return false;
    const mb = p.mana; p.mana -= hp.cost; this.manaCheck(side, mb);
    p.powerUsed = true;
    this.emit({ t: 'power', side, target: hp.tgt ? target : null });
    this.runFx(side, hp.fx, { target, src: null });
    this.resolve();
    return true;
  }


  /* ----- Poder (habilidade ativa dos lacaios) ----- */
  minionPowers(m) { return m && !m.silenced && !m.dead ? (m.pw || []) : []; }
  canMinionPower(side, uid, i) {
    if (this.over || this.pending || this.active !== side) return false;
    const m = this.getChar(uid);
    if (!m || m.isHero || m.side !== side) return false;
    const pw = this.minionPowers(m)[i];
    if (!pw || (m.pwUsed && m.pwUsed[i])) return false;
    if (this.players[side].mana < pw.cost) return false;
    if (pw.tgt && !this.validTargets(side, pw.tgt).length) return false;
    return true;
  }
  useMinionPower(side, uid, i, target) {
    if (!this.canMinionPower(side, uid, i)) return false;
    const m = this.getChar(uid), pw = m.pw[i], p = this.players[side];
    if (pw.tgt && !this.validTargets(side, pw.tgt).some((t) => t.uid === target)) return false;
    const mb = p.mana; p.mana -= pw.cost; this.manaCheck(side, mb);
    m.pwUsed = m.pwUsed || []; m.pwUsed[i] = true;
    this.emit({ t: 'mpower', side, uid, i, target: pw.tgt ? target : null });
    this.runFx(side, pw.fx, { target: pw.tgt ? target : null, src: m });
    this.resolve();
    return true;
  }
  /* ----- Descobrir ----- */
  resolveSeen(side, mode, opts, i, pd) {
    const me = this.players[side], op = this.players[1 - side];
    if (mode === 'recycle') {
      const uid = ((pd && pd.uids) || [])[i], k = me.hand.findIndex((h) => h.uid === uid);
      if (k < 0) return;
      const inst = me.hand.splice(k, 1)[0];
      me.deck.splice(Math.floor(Math.random() * (me.deck.length + 1)), 0, inst.id);
      me.disc = me.disc || {}; me.disc[inst.id] = (me.disc[inst.id] || 0) + 1;
      this.emit({ t: 'toDeck', side, id: inst.id, uid: inst.uid, mine: true });
      this.draw(side, 1);
      return;
    }
    if (mode === 'omen') {
      const k = op.deck.length - 1 - i, id = op.deck.splice(k, 1)[0];
      op.deck.unshift(id);
      this.emit({ t: 'buried', side: 1 - side });
    } else {
      const n = opts.length, top = me.deck.splice(me.deck.length - n, n).reverse(); // top[0] era o topo
      const pick = top.splice(i, 1)[0];
      for (const id of top) me.deck.unshift(id);
      me.deck.push(pick);
      this.draw(side, 1);
    }
  }
  giveCard(side, id) {
    const me = this.players[side];
    if (me.hand.length >= MAX_HAND) { this.emit({ t: 'burn', side, id }); return; }
    const inst = { uid: this.nid('c'), id };
    me.hand.push(inst);
    this.emit({ t: 'draw', side, uid: inst.uid, id });
  }
  choose(side, i) {
    const pd = this.pending;
    if (!pd || pd.side !== side || !pd.opts[i]) return false;
    this.pending = null;
    if (pd.mode) { this.emit({ t: 'discovered', side, id: pd.opts[i], mode: pd.mode }); this.resolveSeen(side, pd.mode, pd.opts, i, pd); this.resolve(); return true; }
    this.emit({ t: 'discovered', side, id: pd.opts[i] });
    this.giveCard(side, pd.opts[i]);
    return true;
  }

  hasMoves(side) {
    const p = this.players[side];
    if (this.canPower(side)) return true;
    for (const m of p.board) for (let i = 0; i < (m.pw || []).length; i++) if (this.canMinionPower(side, m.uid, i)) return true;
    for (let i = 0; i < p.hand.length; i++) if (p.hand[i].id !== 'moeda' && this.playable(side, i)) return true;
    for (const m of p.board) if (this.canAttackNow(side, m.uid)) return true;
    return false;
  }

  /* ----- simulação (IA) ----- */
  clone() {
    const g = Object.create(Game.prototype);
    g.sim = true; g.seq = this.seq + 1000; g.events = []; g.turn = this.turn; g.active = this.active;
    g.over = this.over; g.winner = this.winner; g.first = this.first; g.stadium = this.stadium ? Object.assign({}, this.stadium) : null;
    g.players = this.players.map((p) => ({
      side: p.side, cls: p.cls, mana: p.mana, maxMana: p.maxMana, powerUsed: p.powerUsed, fatigue: p.fatigue, grave: (p.grave || []).slice(), disc: Object.assign({}, p.disc), played: p.played || 0, drain: p.drain || 0,
      hero: Object.assign({}, p.hero, { kw: {} }),
      deck: shuffle(p.deck.slice()),
      hand: p.hand.map((h) => Object.assign({}, h)),
      board: p.board.map((m) => Object.assign({}, m, { kw: Object.assign({}, m.kw), ab: Object.assign({}, m.ab), pwUsed: (m.pwUsed || []).slice() })),
    }));
    return g;
  }
}

/* ------------------------------------------------------------------ IA */
const AI = (() => {
  function minionValue(m) {
    let v = m.atk * 1.5 + m.hp;
    if (m.kw.taunt) v += 2;
    if (m.kw.shield) v += m.atk * 0.7 + 1;
    if (m.kw.wind) v += m.atk * 1.1;
    if (m.kw.life) v += m.atk * 0.8;
    if (m.frozen) v -= m.atk * 0.8;
    if (m.conf > 0) v -= m.atk * 0.5;
    if (m.bleed) v -= 1.5;
    if (m.burn > 0) v -= 1 + m.burn * 0.6;
    if (m.pois) v -= 3;
    if (m.ab && !m.silenced) { if (m.ab.jeff) v += 2; if (m.ab.pomni) v += 2.5; }
    return v;
  }
  function heroValue(h) {
    const t = h.hp + h.armor;
    if (t <= 0) return -1000;
    return t >= 20 ? t : 20 - (20 - t) * 1.8;
  }
  function evaluate(g, side) {
    const me = g.players[side], op = g.players[1 - side];
    if (op.hero.hp <= 0 && me.hero.hp > 0) return 10000;
    if (me.hero.hp <= 0) return -10000;
    let s = heroValue(me.hero) - heroValue(op.hero) * 1.15;
    for (const m of me.board) s += minionValue(m);
    for (const m of op.board) s -= minionValue(m) * 1.1;
    s += me.hand.length * 2 - op.hand.length * 1.5;
    s += op.deck.filter((x) => CARDS[x].onDraw).length * 4;
    return s;
  }
  function enumerate(g, side) {
    const p = g.players[side], acts = [], seen = new Set();
    p.hand.forEach((h, idx) => {
      if (seen.has(h.id)) return;
      if (!g.playable(side, idx)) return;
      const c = CARDS[h.id];
      seen.add(h.id);
      const spec = g.targetSpec(c, side);
      const pos = p.board.length;
      if (spec) {
        const vt = g.validTargets(side, spec);
        if (vt.length) { vt.forEach((t) => acts.push({ type: 'play', idx, target: t.uid, pos })); return; }
      }
      acts.push({ type: 'play', idx, target: null, pos });
    });
    for (const m of p.board) {
      if (!g.canAttackNow(side, m.uid)) continue;
      for (const t of g.attackTargets(side, m.uid)) acts.push({ type: 'attack', a: m.uid, d: t.uid });
    }
    for (const m of p.board) (m.pw || []).forEach((pw, i) => {
      if (!g.canMinionPower(side, m.uid, i)) return;
      if (pw.tgt) g.validTargets(side, pw.tgt).forEach((t) => acts.push({ type: 'mpower', u: m.uid, i, target: t.uid }));
      else acts.push({ type: 'mpower', u: m.uid, i, target: null });
    });
    if (g.canPower(side)) {
      const hp = g.heroPower(side);
      if (hp.tgt) g.validTargets(side, hp.tgt).forEach((t) => acts.push({ type: 'power', target: t.uid }));
      else acts.push({ type: 'power', target: null });
    }
    return acts;
  }
  function apply(g, side, a) {
    if (a.type === 'play') return g.play(side, a.idx, a.target, a.pos);
    if (a.type === 'attack') return g.attack(side, a.a, a.d);
    if (a.type === 'power') return g.usePower(side, a.target);
    if (a.type === 'mpower') return g.useMinionPower(side, a.u, a.i, a.target);
    return false;
  }
  const LEVELS = { 1: { noise: 6, look: false, skipPower: 0.4 }, 2: { noise: 1.5, look: false, skipPower: 0 }, 3: { noise: 0, look: true, skipPower: 0 } };

  function scoreActions(g, side, acts, base) {
    const out = [];
    for (const a of acts) {
      const c = g.clone();
      if (!apply(c, side, a)) continue;
      let s = evaluate(c, side) - base;
      if (a.type === 'play') {
        const card = CARDS[g.players[side].hand[a.idx].id];
        s += card.cost * 0.8;
        if (card.id === 'moeda') s = -5;
      } else if (a.type === 'power') s += 1.6;
      else if (a.type === 'mpower') s += 1.2 + g.getChar(a.u).pw[a.i].cost * 0.35;
      out.push({ a, s, c });
    }
    return out;
  }

  function choose(g, side, level) {
    const L = LEVELS[level] || LEVELS[2];
    const p = g.players[side];
    const base = evaluate(g, side);
    let acts = enumerate(g, side);
    if (L.skipPower && Math.random() < L.skipPower) acts = acts.filter((a) => a.type !== 'power' && a.type !== 'mpower');
    const scored = scoreActions(g, side, acts, base);
    // A Moeda: só se destravar uma carta que não cabe na mana atual
    const coinIdx = p.hand.findIndex((h) => h.id === 'moeda');
    if (coinIdx >= 0 && g.playable(side, coinIdx)) {
      const unlock = p.hand.some((h) => h.id !== 'moeda' && CARDS[h.id].cost === p.mana + 1 && CARDS[h.id].cost <= p.maxMana + 1 && (CARDS[h.id].type === 'spell' || p.board.length < MAX_BOARD));
      if (unlock && p.mana >= 1 && !scored.some((x) => x.a.type === 'play' && CARDS[p.hand[x.a.idx].id].cost >= p.mana)) {
        scored.push({ a: { type: 'play', idx: coinIdx, target: null, pos: p.board.length }, s: 8, c: null });
      }
    }
    if (!scored.length) return { type: 'end' };
    if (L.look) {
      scored.sort((x, y) => y.s - x.s);
      for (const x of scored.slice(0, 5)) {
        if (!x.c) continue;
        const nxt = scoreActions(x.c, side, enumerate(x.c, side), evaluate(x.c, side));
        let best = 0;
        for (const y of nxt) if (y.s > best) best = y.s;
        x.s += best * 0.5;
      }
    }
    let best = null, bs = -Infinity;
    for (const x of scored) {
      const v = x.s + (L.noise ? (Math.random() - 0.5) * L.noise : 0);
      if (v > bs) { bs = v; best = x; }
    }
    if (!best || best.s < (level === 1 ? 0.6 : 0.3)) return { type: 'end' };
    return best.a;
  }

  return { choose, evaluate, enumerate };
})();

const API = { CARDS, HEROES, Game, AI, KW_NAMES, ST_NAMES, CLS_NAMES, MAX_HAND, MAX_BOARD, MAX_MANA, HERO_HP, buildDeck, poolFor, maxCopies };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
root.CE = API;
})(typeof window !== 'undefined' ? window : globalThis);