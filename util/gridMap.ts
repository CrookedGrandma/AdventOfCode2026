export class GridMap<T> {
    private readonly grid: Map<number, Map<number, T>> = new Map();

    public get(x: number, y: number): T | undefined {
        return this.grid.get(y)?.get(x);
    }

    public set(x:number, y: number, value: T): void {
        if (!this.grid.has(y)) {
            this.grid.set(y, new Map());
        }
        this.grid.get(y)!.set(x, value);
    }

    public find(value: T): [x: number, y: number] | undefined {
        for (const [y, row] of this.grid) {
            for (const [x, v] of row) {
                if (v === value) {
                    return [x, y];
                }
            }
        }
    }

    public colCount(): number {
        const rows = Array.from(this.grid.values());
        const xs = rows.flatMap(row => Array.from(row.keys()));
        return Math.max(...xs) - Math.min(...xs) + 1;
    }

    public rowCount(): number {
        const ys = Array.from(this.grid.keys());
        return Math.max(...ys) - Math.min(...ys) + 1;
    }

    public clone(): GridMap<T> {
        const clone = new GridMap<T>();
        for (const [y, row] of this.grid) {
            for (const [x, value] of row) {
                clone.set(x, y, value);
            }
        }
        return clone;
    }
}