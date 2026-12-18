import {Handler} from "../handler.ts";
import {Grid} from "../util/grid.ts";
import {getShortestPathAStar, getShortestStatePathAStar, manhattanDistance, positionsEqual, sum} from "../util.ts";

export class H10 extends Handler {
    regions: Grid<Tile>[];
    robotStartPos: Position[][];
    shelterPos: Position[][];

    constructor(input: string[]) {
        super(input);

        const regionBlocks: string[][] = [];
        let block: string[] = [];
        for (let line of this.input) {
            if (line) {
                block.push(line);
            }
            else {
                regionBlocks.push(block);
                block = [];
            }
        }
        if (block.length > 0) {
            regionBlocks.push(block);
        }
        this.robotStartPos = [];
        this.shelterPos = [];
        for (let _ of regionBlocks) {
            this.robotStartPos.push([]);
            this.shelterPos.push([]);
        }

        const regionTiles: Tile[][][] = regionBlocks
            .map((b, i) => b
                .map((row, y) => row.split("")
                    .map((c, x) => {
                        if (c === "@")
                            this.robotStartPos[i].push({x, y});
                        if (c === "S")
                            this.shelterPos[i].push({x, y});
                        return Tile.fromChar(c, x, y);
                    })));
        this.regions = regionTiles.map(region => new Grid(region, t => t.char));
    }

    runA(input: string[]): Output {
        let product = 1;
        for (let i = 0; i < this.regions.length; i++) {
            console.log("Finding paths for region", i + 1);
            const region = this.regions[i];
            const robotStarts = this.robotStartPos[i];
            const shelters = this.shelterPos[i];

            let total = 0;
            for (let j = 0; j < robotStarts.length; j++) {
                console.log("Robot", j + 1);
                const path = getShortestPathAStar(robotStarts[j], shelters[j],
                    from => region.fourAroundContained(from.x, from.y)
                        .map(([x, y]) => region.getItem(x, y)!)
                        .filter(t => t.isWalkable)
                        .map(t => ({x: t.x, y: t.y})),
                    from => manhattanDistance(from, shelters[j]),
                    () => 1);
                total += path.length;
                console.log("Length of path:", path.length);
            }

            product *= total;
            console.log("Total for region:", total, "\n");
        }

        return product;
    }

    runB(input: string[]): Output | undefined {
        let product = 1;
        for (let i = 0; i < this.regions.length; i++) {
            console.log("Finding paths for region", i + 1);
            const region = this.regions[i];
            const robotStarts = this.robotStartPos[i];
            const shelters = this.shelterPos[i];

            const instructions = getShortestStatePathAStar<Position[]>(
                robotStarts,
                shelters,
                robots => [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([dx, dy]) => {
                    const newPos = robots.map(({x, y}) => region.getItem(x + dx, y + dy)!.isWalkable
                        ? {x: x + dx, y: y + dy}
                        : {x, y});
                    if (robots.every((pos, i) => positionsEqual(pos, newPos[i])))
                        return undefined;
                    return newPos;
                }).filter(pos => !!pos),
                robots => sum(robots.map((pos, i) => manhattanDistance(pos, shelters[i]))),
                () => robotStarts.length,
                (a, b) => a.every((pos, i) => positionsEqual(pos, b[i])),
            );

            product *= instructions.length
            console.log("Total for region:", instructions.length, "\n");
        }

        return product;
    }
}

class Tile {
    x: number;
    y: number;
    isWalkable: boolean;
    hasShelter: boolean;
    char: string;

    constructor(x: number, y: number, isWalkable: boolean, hasShelter: boolean, char: string) {
        this.x = x;
        this.y = y;
        this.isWalkable = isWalkable;
        this.hasShelter = hasShelter;
        this.char = char;
    }

    static fromChar(char: string, x: number, y: number): Tile {
        if (char === "." || char === "@")
            return new Tile(x, y, true, false, ".");
        if (char === "S")
            return new Tile(x, y, true, true, "S");
        if (char === "#")
            return new Tile(x, y, false, false, "#");
        throw new Error("bro dit is geen goed ding");
    }
}
