import {Handler} from "../handler.ts";
import {Grid} from "../util/grid.ts";
import {intersection, remove} from "../util.ts";

type Edge = [from: number, to: number];

const cx1 = 47;
const cy1 = 30;
const cx2 = 29;
const cy2 = 59;
const cx3 = 56;
const cy3 = 35;
const find = 2026;
// example:
// const cx1 = 11;
// const cy1 = 20;
// const cx2 = 10;
// const cy2 = 22;
// const cx3 = 12;
// const cy3 = 20;
// const find = 7;

export class H6 extends Handler {
    edges: Edge[];
    edgeMap: Map<number, number[]> = new Map();
    size: number;
    grid: Grid<number>;

    constructor(input: string[]) {
        super(input);

        this.edges = input.flatMap(
            line => {
                const [l, r] = line.split("-", 2);
                const nl = +l;
                return r.split(",").map(re => {
                    const nre = +re;
                    return (nl < nre ? [nl, nre] : [nre, nl]) as Edge;
                });
            }
        ).toSorted(([l1, r1], [l2, r2]) => l1 !== l2 ? l1 - l2 : r1 - r2);

        for (const [l, r] of this.edges) {
            if (!this.edgeMap.has(l)) {
                this.edgeMap.set(l, []);
            }
            this.edgeMap.get(l)!.push(r);
            if (!this.edgeMap.has(r)) {
                this.edgeMap.set(r, []);
            }
            this.edgeMap.get(r)!.push(l);
        }
        for (const v of this.edgeMap.values()) {
            v.sort((a, b) => a - b);
        }

        this.size = Math.sqrt(this.edgeMap.size);
        console.log("SIZE:", this.size);

        this.grid = this.constructGrid();
    }

    runA(input: string[]): Output {
        const middle = Math.floor(this.size / 2);
        return this.grid.getItem(middle, middle)!;
    }

    runB(input: string[]): Output | undefined {
        const grid = this.findGridOrientation();
        const [x1, y1] = grid.findItem(1)!;
        const dx = cx1 - x1;
        const dy = cy1 - y1;
        const [x, y] = grid.findItem(find)!;
        return `${x + dx},${y + dy}`;
    }

    private constructGrid(): Grid<number> {
        const grid = new Grid(this.size, this.size, -1, x => `${x}${" ".repeat(5 - x.toString().length)}`);

        const start = this.findCorner();

        grid.setItem(0, 0, start);
        const neighbours = this.edgeMap.get(start)!;
        grid.setItem(0, 1, neighbours[0]);
        grid.setItem(1, 0, neighbours[1]);
        remove(this.edgeMap.get(neighbours[0])!, start);
        remove(this.edgeMap.get(neighbours[1])!, start);

        let diagonal = neighbours;
        for (let i = 2; i < 2 * this.size - 1; i++) {
            diagonal = this.fillNextDiagonal(grid, diagonal, i >= this.size);
        }

        grid.printGrid();
        return grid;
    }

    private findCorner() {
        let start: number = 0;
        for (let [l, n] of this.edgeMap.entries()) {
            if (n.length === 2) {
                start = l;
                break;
            }
        }
        if (!start) throw new Error('perdon');
        return start;
    }

    private fillNextDiagonal(grid: Grid<number>, diagonal: number[], overHalf: boolean): number[] {
        const di = diagonal.length;
        const newDiagonal: number[] = new Array(overHalf ? di - 1 : di + 1).fill(-1);
        const finalNewNumberIndex = newDiagonal.length - 1;

        const x = (i: number) => (overHalf ? this.size - di + 1 : 0) + i;
        const y = (i: number) => (overHalf ? this.size - 1 : di) - i;

        for (let i = 1; i < finalNewNumberIndex; i++) {
            const a = diagonal[overHalf ? i : i - 1];
            const b = diagonal[overHalf ? i + 1 : i];
            const aN = this.edgeMap.get(a)!;
            const bN = this.edgeMap.get(b)!;
            const overlap = intersection(aN, bN);
            if (overlap.length !== 1) throw new Error('overlapperdon');
            const pick = overlap[0];
            newDiagonal[i] = pick;
            grid.setItem(x(i), y(i), pick);
            remove(aN, pick);
            remove(bN, pick);
            const pickN = this.edgeMap.get(pick)!;
            remove(pickN, a);
            remove(pickN, b);
        }

        const first = diagonal[0];
        const firstN = this.edgeMap.get(first)!;
        if (firstN.length !== 1) throw new Error(`firstperdon at di ${di}`);
        const firstPick = firstN[0];
        newDiagonal[0] = firstPick;
        grid.setItem(x(0), y(0), firstPick);
        remove(firstN, firstPick);
        const firstPickN = this.edgeMap.get(firstPick)!;
        remove(firstPickN, first);
        remove(firstPickN, diagonal[1]);

        if (!overHalf || di > 2) {
            const last = diagonal[di - 1];
            const lastN = this.edgeMap.get(last)!;
            if (lastN.length !== 1) throw new Error('lastperdon');
            const lastPick = lastN[0];
            newDiagonal[finalNewNumberIndex] = lastPick;
            grid.setItem(x(finalNewNumberIndex), y(finalNewNumberIndex), lastPick);
            remove(lastN, lastPick);
            const lastPickN = this.edgeMap.get(lastPick)!;
            remove(lastPickN, last);
            remove(lastPickN, diagonal[di - 2]);
        }

        return newDiagonal;
    }

    private findGridOrientation(): Grid<number> {
        let grid = this.grid;
        for (let i = 0; i < 4; i++) {
            console.log(i, "unflipped")
            grid.printGrid();
            if (this.verifyGrid(grid))
                return grid;
            const flipH = grid.flipH();
            console.log(i, "flipped horizontally")
            flipH.printGrid();
            if (this.verifyGrid(flipH))
                return flipH;
            const flipV = grid.flipV();
            console.log(i, "flipped vertically")
            flipV.printGrid();
            if (this.verifyGrid(flipV))
                return flipV;
            const flipDiag1 = grid.flipAlongNWtoSE();
            console.log(i, "flipped along NW to SE")
            flipDiag1.printGrid();
            if (this.verifyGrid(flipDiag1))
                return flipDiag1;

            console.log("rotating...")
            grid = grid.rotate();
        }
        throw new Error("No solution found");
    }

    private verifyGrid(grid: Grid<number>): boolean {
        const [x1, y1] = grid.findItem(1)!;
        const dx = cx1 - x1;
        const dy = cy1 - y1;
        const [x2, y2] = grid.findItem(2)!;
        const [x3, y3] = grid.findItem(3)!;
        return x1 + dx == cx1 && y1 + dy == cy1
            && x2 + dx == cx2 && y2 + dy == cy2
            && x3 + dx == cx3 && y3 + dy == cy3;
    }

}