/*	Narcissa

Aluno 1: 61605 Goncalo Carvalho <-- mandatory to fill
Aluno 2: 61626 Augusto Mateus <-- mandatory to fill

Comentario:

O ficheiro "Narcissa.js" tem de incluir, logo nas primeiras linhas,
um comentário inicial contendo: o nome e número dos dois alunos que
realizaram o projeto; indicação de quais as partes do trabalho que
foram feitas e das que não foram feitas (para facilitar uma correção
sem enganos); ainda possivelmente alertando para alguns aspetos da
implementação que possam ser menos óbvios para o avaliador.

0123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789
*/



// GLOBAL CONSTANTS

const ANIMATION_EVENTS_PER_SECOND = 15; //set to 4, it was the default

const STARTING_BODY_SIZE = 4;

const IMAGE_NAME_EMPTY = "empty";
const IMAGE_NAME_INVALID = "invalid";
const IMAGE_NAME_SHRUB = "shrub";
const IMAGE_NAME_BERRY_BLUE = "berryBlue";
const IMAGE_NAME_SNAKE_HEAD = "snakeHead";
const IMAGE_NAME_SNAKE_BODY = "snakeBody";

const LEVEL_NOT_PART_OF_THE_GAME = -2;
const LEVEL_NOT_EATABLE = -1;
const LEVEL_EATABLE = 0;
const LEVEL_EATER = 1;

// GLOBAL VARIABLES

let control;	// Try not no define more global variables

// ACTORS

class Actor {
	constructor(x, y, imageName, level) {
		this.x = x;
		this.y = y;
		this.atime = 0;	// This has a very technical role in the control of the animations
		this.imageName = imageName;
		this.show();
		this.level = level;
	}

	draw(x, y, image) {
		control.ctx.drawImage(image, x * ACTOR_PIXELS_X, y * ACTOR_PIXELS_Y);
	}

	show() {
		this.checkPosition();
		control.world[this.x][this.y] = this;
		this.draw(this.x, this.y, GameImages[this.imageName]);
	}

	hide() {
		control.world[this.x][this.y] = control.getEmpty();
		this.draw(this.x, this.y, GameImages[IMAGE_NAME_EMPTY]);
	}

	move(dx, dy) {
		this.hide();
		this.x += dx;
		this.y += dy;
		this.show();
	}
	
	animation(x, y) {
	}

	checkPosition() {
		if (control.world[this.x] === undefined || control.world[this.x][this.y] === undefined)
			fatalError("Invalid position");
	}
}

class Shrub extends Actor {
	constructor(x, y, color) {
		super(x, y, IMAGE_NAME_SHRUB, LEVEL_NOT_EATABLE); 
	}
}

class Empty extends Actor {
	constructor() {
		super(-1, -1, IMAGE_NAME_EMPTY, LEVEL_NOT_PART_OF_THE_GAME);
		this.atime = Number.MAX_SAFE_INTEGER;	// This has a very technical role
	}

	show() {}
	
	hide() {}
}

class Invalid extends Actor {
	constructor(x, y) { super(x, y, IMAGE_NAME_INVALID, LEVEL_NOT_PART_OF_THE_GAME); }
}

class Berry extends Actor {
	constructor(x, y, color) {
		super(x, y, color, LEVEL_EATABLE);
	}
}

class Snake extends Actor {
	constructor(x, y) {
		super(x, y, IMAGE_NAME_SNAKE_HEAD, LEVEL_EATER);
		this.motion = [1,0];
		//[this.movex, this.movey]
		this.prevMotion = [1,0];
		this.body = [];
		for(let i = 0; i < STARTING_BODY_SIZE; i++) {
			let prev;
			if(i === 0)
				prev = this;
			else
				prev = this.body[i - 1];

			this.body.push(new SnakeBody(x-i-1, y, i, prev)) 
		}
	}

	getPrevMotion() {
		return this.prevMotion;
	}

	handleKey() {
		let k = control.getKey();
		if (k === null)	// ignore
			;
		else {
			if (typeof(k) === "string")	// special command
				if(k == '1') // Pause
					mesg("You have paused the game, Narcissa will wait for you.");
				else
					mesg("special command == " + k);
			else {	// change direction
				this.motion = k;
				//mesg("change direction == " + k)
			}
		}
	}

	animation(x, y) {
		this.prevMotion = this.motion;
		this.handleKey();
		this.move(this.motion[0], this.motion[1]);
		for (let i = 0; i < this.body.length; i++) {
			this.body[i].follow();
		}
	}	
}

class SnakeBody extends Actor {
	constructor(x, y, n, prev){
		super(x, y, IMAGE_NAME_SNAKE_BODY, LEVEL_NOT_EATABLE);
		this.prev = prev;
		this.motion = this.prev.getPrevMotion();
		this.prevMotion = this.prev.getPrevMotion();
	}

	getPrevMotion() {
		return this.prevMotion;
	}

	animation(x, y) {
	}

	follow() {
		this.prevMotion = this.motion;
		this.motion = this.prev.getPrevMotion();
		this.move(this.motion[0], this.motion[1]);
	}
}



// GAME CONTROL
class GameControl {
	constructor() {
		let c = document.getElementById('canvas1');
		control = this;	// setup global var
		this.key = 0;
		this.time = 0;
		this.ctx = document.getElementById("canvas1").getContext("2d");
		this.empty = new Empty();	// only one empty actor needed, global var
		this.world = this.createWorld();
		this.loadLevel(1);
		this.setupEvents();
	}

	getEmpty() {
		return this.empty;
	}

	createWorld() { // matrix needs to be stored by columns
		let world = new Array(WORLD_WIDTH);
		for( let x = 0 ; x < WORLD_WIDTH ; x++ ) {
			let a = new Array(WORLD_HEIGHT);
			for( let y = 0 ; y < WORLD_HEIGHT ; y++ )
				a[y] = this.empty;
			world[x] = a;
		}
		return world;
	}

	loadLevel(level) {
		if( level < 1 || level > MAPS.length )
			fatalError("Invalid level " + level)
		let map = MAPS[level-1];	// -1 because levels start at 1
		for(let x=0 ; x < WORLD_WIDTH ; x++)
			for(let y=0 ; y < WORLD_HEIGHT ; y++) {
					// x/y reversed because map is stored by lines
				GameFactory.actorFromCode(map[y][x], x, y);
			}
	}

	getKey() {
		let k = this.key;
		this.key = 0;
		switch( k ) {
			case 37: case 79: case 74: return [-1, 0];	// LEFT, O, J
			case 38: case 81: case 73: return [0, -1];	// UP, Q, I
			case 39: case 80: case 76: return [1, 0];	// RIGHT, P, L
			case 40: case 65: case 75: return [0, 1];	// DOWN, A, K
			case 0: return null;
			default: return String.fromCharCode(k);
		// http://www.cambiaresearch.com/articles/15/javascript-char-codes-key-codes
		};	
	}

	setupEvents() {
		addEventListener("keydown", e => this.keyDownEvent(e), false);
		addEventListener("keyup", e => this.keyUpEvent(e), false);
		setInterval(() => this.animationEvent(), 1000 / ANIMATION_EVENTS_PER_SECOND);
	}

	animationEvent() {
		this.time++;
		for(let x=0 ; x < WORLD_WIDTH ; x++)
			for(let y=0 ; y < WORLD_HEIGHT ; y++) {
				let a = this.world[x][y];
				if( a.atime < this.time ) {
					a.atime = this.time;
					a.animation(x, y);
				}
			}
	}

	keyDownEvent(e) {
		this.key = e.keyCode;
	}

	keyUpEvent(e) {

	}
}


// Functions called from the HTML page
function onLoad() {
	// Asynchronously load the images and then run the game
	GameImages.loadAll(() => new GameControl());
}

function b1() { mesg("button1") }
function b2() { mesg("button2") }