import {Handler} from "../handler.ts";
import {Grid} from "../util/grid.ts";
import {fourAround, sum} from "../util.ts";

const printMap: Record<string, number> = {
    "|": 2,
    "-": 3,
    "F": 5,
    "7": 7,
    "L": 11,
    "J": 13,
};

export class H9 extends Handler {
    grid: Grid<Spot>;

    constructor(input: string[]) {
        super(input);
        this.grid = new Grid(
            this.input.map(line => line.split("").map(icon => Spot.fromIcon(icon))),
            spot => spot.icon);
    }

    runA(input: string[]): Output {
        this.fillUnknown(this.grid);
        return this.calculatePrintTime(this.grid);
    }

    runB(input: string[]): Output | undefined {
        // 100% all in that this will be creating a closed loop, 100% no zin in
        return undefined;
    }

    private fillUnknown(grid: Grid<Spot>, print: boolean = false) {
        let positionsFilled = 0, i = 1;
        if (print) {
            console.log("Starting grid:");
            grid.printGrid();
        }
        do {
            positionsFilled = 0;
            for (let y = 0; y < grid.rowCount; y++) {
                for (let x = 0; x < grid.colCount; x++) {
                    if (grid.getItem(x, y)!.known)
                        continue;

                    const {top, right, bottom, left} = this.getNeighbours(grid, x, y);
                    const topConnects = this.connects(top, c => c.bottom);
                    const rightConnects = this.connects(right, c => c.left);
                    const bottomConnects = this.connects(bottom, c => c.top);
                    const leftConnects = this.connects(left, c => c.right);
                    const connections = [topConnects, rightConnects, bottomConnects, leftConnects];
                    const workingConnections = connections.filter(Boolean);
                    if (workingConnections.length > 2) {
                        throw new Error(`oepsie meer dan twee verbindingen op ${x},${y}`);
                    }
                    const nonConnections = connections.filter(c => c === false);
                    if (nonConnections.length === 3) {
                        throw new Error(`oepsie hier moest een trace maar kan niet op ${x},${y}`);
                    }
                    if (nonConnections.length === 2) {
                        const spot = this.getSpotFromBlocks(topConnects, rightConnects, bottomConnects, leftConnects);
                        grid.setItem(x, y, spot);
                        positionsFilled++;
                    }
                    if (workingConnections.length === 2) {
                        const spot = this.getSpotFromConnections(topConnects, rightConnects, bottomConnects, leftConnects);
                        grid.setItem(x, y, spot);
                        positionsFilled++;
                    }
                }
            }
            console.log(`Positions filled after pass ${i++}:`, positionsFilled);
            if (print) grid.printGrid();
        } while (positionsFilled > 0);
    }

    private getNeighbours(grid: Grid<Spot>, x: number, y: number) {
        const [
            [tx, ty],
            [rx, ry],
            [bx, by],
            [lx, ly],
        ] = fourAround(x, y);
        const top = grid.getItem(tx, ty);
        const right = grid.getItem(rx, ry);
        const bottom = grid.getItem(bx, by);
        const left = grid.getItem(lx, ly);
        return {top, right, bottom, left};
    }

    private connects(spot: Spot | undefined, direction: (connects: Directions) => boolean): boolean | undefined {
        if (!spot)
            return false;
        if (spot.known)
            return direction(spot.connects);
        return undefined;
    }

    private getSpotFromBlocks(
        topConnects: boolean | undefined,
        rightConnects: boolean | undefined,
        bottomConnects: boolean | undefined,
        leftConnects: boolean | undefined): Spot
    {
        if (topConnects === false) {
            if (rightConnects === false) {
                return Spot.fromIcon("7");
            }
            if (bottomConnects === false) {
                return Spot.fromIcon("-");
            }
            if (leftConnects === false) {
                return Spot.fromIcon("F");
            }
        }
        if (rightConnects === false) {
            if (bottomConnects === false) {
                return Spot.fromIcon("J");
            }
            if (leftConnects === false) {
                return Spot.fromIcon("|");
            }
        }
        if (bottomConnects === false && leftConnects === false) {
            return Spot.fromIcon("L");
        }
        throw new Error("oepsie getSpotFromBlocks aangeroepen maar kan niet");
    }

    private getSpotFromConnections(
        topConnects: boolean | undefined,
        rightConnects: boolean | undefined,
        bottomConnects: boolean | undefined,
        leftConnects: boolean | undefined): Spot
    {
        if (topConnects) {
            if (rightConnects) {
                return Spot.fromIcon("L");
            }
            if (bottomConnects) {
                return Spot.fromIcon("|");
            }
            if (leftConnects) {
                return Spot.fromIcon("J");
            }
        }
        if (rightConnects) {
            if (bottomConnects) {
                return Spot.fromIcon("F");
            }
            if (leftConnects) {
                return Spot.fromIcon("-");
            }
        }
        if (bottomConnects && leftConnects) {
            return Spot.fromIcon("7");
        }
        throw new Error("oepsie getSpotFromConnections aangeroepen maar kan niet");
    }

    private calculatePrintTime(grid: Grid<Spot>): number {
        const times = grid.allRows
            .map((row, y) => row
                .map((spot, x) => (1 + y + 1000 * x) * (printMap[spot.icon] || 0)));
        return sum(times.flat());
    }
}

interface Directions {top: boolean, right: boolean, bottom: boolean, left: boolean}
class Spot {
    icon: string;
    known: boolean;
    connects: Directions;
    obstructs: boolean;

    constructor(icon: string, known: boolean, top: boolean = false, right: boolean = false, bottom: boolean = false, left: boolean = false) {
        this.icon = icon;
        this.known = known;
        this.connects = {top, right, bottom, left};
        this.obstructs = known && !top && !right && !bottom && !left;
    }

    static fromIcon(icon: string): Spot {
        if (icon === "#")
            return new Spot(icon, true, false, false, false, false);
        if (icon === ".")
            return new Spot(icon, false);
        if (icon === "|")
            return new Spot(icon, true, true, false, true, false);
        if (icon === "-")
            return new Spot(icon, true, false, true, false, true);
        if (icon === "F")
            return new Spot(icon, true, false, true, true, false);
        if (icon === "7")
            return new Spot(icon, true, false, false, true, true);
        if (icon === "L")
            return new Spot(icon, true, true, true, false, false);
        if (icon === "J")
            return new Spot(icon, true, true, false, false, true);
        throw new Error(`Unknown icon: ${icon}`);
    }
}