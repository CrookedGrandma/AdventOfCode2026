import {Handler} from "../handler.ts";
import {Grid} from "../util/grid.ts";

export class H3 extends Handler {
    grid: Grid<boolean>;

    constructor(input: string[]) {
        super(input);
        this.grid = new Grid(input.map(line => line.split("").map(s => s == "#")));
    }


    runA(input: string[]): Output {
        const squares = this.getSquares();
        return squares.length;
    }

    runB(input: string[]): Output | undefined {
        const squares = this.getSquares2();
        return squares.length;
    }

    getSquares(): Square[] {
        const squares: Square[] = [];

        for (let y = 0; y < this.grid.rowCount - 1; y++) {
            for (let x = 0; x < this.grid.colCount - 1; x++) {
                if (!this.grid.getItem(x, y))
                    continue;

                const maxSize = Math.min(this.grid.colCount - x, this.grid.rowCount - y);
                for (let size = 1; size < maxSize; size++) {
                    if (
                        this.grid.getItem(x + size, y)
                        && this.grid.getItem(x, y + size)
                        && this.grid.getItem(x + size, y + size)
                    ) {
                        squares.push({ startPos: {x, y}, size });
                    }
                }
            }
        }

        return squares;
    }

    getSquares2(): Square[] {
        const squares: Square[] = [];

        for (let y = 0; y < this.grid.rowCount - 1; y++) {
            for (let x = 0; x < this.grid.colCount - 1; x++) {
                const maxSize = Math.min(this.grid.colCount - x, this.grid.rowCount - y);
                for (let size = 1; size < maxSize; size++) {
                    for (let rot = 0; rot < size; rot++) {
                        if (
                            this.grid.getItem(x + rot, y)
                            && this.grid.getItem(x + size, y + rot)
                            && this.grid.getItem(x, y + size - rot)
                            && this.grid.getItem(x + size - rot, y + size)
                        ) {
                            squares.push({ startPos: {x, y}, size, rotation: rot });
                        }
                    }
                }
            }
        }

        return squares;
    }

}

interface Square {
    startPos: Position;
    size: number;
    rotation?: number;
}