import {eightAround, fourAround} from "../util.ts";

type PrintMapping<T> = (item: T, x: number, y: number) => string;

export class Grid<T> {
    private readonly rows: T[][];
    private readonly columns: T[][];
    private readonly printMapping?: PrintMapping<T>;

    constructor(rows: T[][], printMapping?: PrintMapping<T>);
    constructor(sizeX: number, sizeY: number, initValue: T, printMapping?: PrintMapping<T>);
    constructor(rowsOrSizeX: T[][] | number, printMappingOrSizeY?: PrintMapping<T> | number, initValue?: T, printMappingParam?: PrintMapping<T>) {
        let rows: T[][];
        let printMapping: PrintMapping<T> | undefined = undefined;
        if (typeof rowsOrSizeX === "number") {
            if (typeof printMappingOrSizeY !== "number") {
                throw new TypeError("Grid constructor called incorrectly")
            }
            rows = new Array(printMappingOrSizeY).fill([]).map(() => new Array(rowsOrSizeX).fill(initValue));
            printMapping = printMappingParam;
        }
        else {
            if (typeof printMappingOrSizeY === "number") {
                throw new TypeError("Grid constructor called incorrectly")
            }
            rows = rowsOrSizeX;
            printMapping = printMappingOrSizeY;
        }

        this.rows = rows;
        this.columns = rows[0].map((_, iCol) => rows.map(row => row[iCol]));
        this.printMapping = printMapping;
    }

    getRow(i: number) {
        return this.rows[i];
    }

    getCol(i: number) {
        return this.columns[i];
    }

    getItems() {
        return this.rows.flat();
    }

    getItem(iCol: number, iRow: number): T | undefined {
        return this.rows[iRow]?.[iCol];
    }

    setItem(iCol: number, iRow: number, value: T) {
        this.rows[iRow][iCol] = value;
        this.columns[iCol][iRow] = value;
    }

    findItem(item: T): [iCol: number, iRow: number] | undefined {
        for (let iRow = 0; iRow < this.rowCount; iRow++) {
            for (let iCol = 0; iCol < this.colCount; iCol++) {
                if (this.getItem(iCol, iRow) === item) {
                    return [iCol, iRow];
                }
            }
        }
    }

    get rowCount() {
        return this.rows.length;
    }

    get colCount() {
        return this.columns.length;
    }

    get itemCount() {
        return this.colCount * this.rowCount;
    }

    get allRows() {
        return this.rows;
    }

    get allColumns() {
        return this.columns;
    }

    contains(x: number, y: number): boolean {
        return x >= 0 && x < this.colCount
            && y >= 0 && y < this.rowCount;
    }

    fourAroundContained(x: number, y: number): [x: number, y: number][] {
        const around = fourAround(x, y);
        return around.filter(([x, y]) => this.contains(x, y));
    }

    eightAroundContained(x: number, y: number): [x: number, y: number][] {
        const around = eightAround(x, y);
        return around.filter(([x, y]) => this.contains(x, y));
    }

    printGrid(printMapping?: PrintMapping<T>) {
        const mapping = printMapping ?? this.printMapping ?? ((i: T) => `${i}`);
        this.allRows.forEach((row, y) =>
            console.log(row.map((i, x) => mapping(i, x, y)).join("")));
    }

    flipH(): Grid<T> {
        const flippedItems = this.allRows.map(row => [...row].reverse());
        return new Grid(flippedItems, this.printMapping);
    }

    flipV(): Grid<T> {
        const flippedItems = this.allRows
            .map((row, y) => row
                .map((_, x) => this.getItem(x, this.rowCount - y - 1)!));
        return new Grid<T>(flippedItems, this.printMapping);
    }

    flipAlongNWtoSE(): Grid<T> {
        const flippedItems = this.allRows
            .map((row, y) => row
                .map((_, x) => this.getItem(y, x)!));
        return new Grid<T>(flippedItems, this.printMapping);
    }

    rotate(): Grid<T> {
        const grid = new Grid<T>(this.rowCount, this.colCount, undefined as T, this.printMapping);
        for (let oldY = 0, newX = this.colCount - 1; oldY < this.rowCount; oldY++, newX--) {
            for (let oldX = 0, newY = 0; oldX < this.colCount; oldX++, newY++) {
                grid.setItem(newX, newY, this.getItem(oldX, oldY)!);
            }
        }
        return grid;
    }
}
