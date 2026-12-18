export function chunkIntoN<T>(arr: T[], n: number): T[][] {
    const size = Math.ceil(arr.length / n);
    return chunkIntoSize(arr, size, n);
}

export function chunkIntoSize<T>(arr: T[], size: number, count?: number): T[][] {
    if (!count)
        count = Math.ceil(arr.length / size);
    return Array.from({ length: count }, (_, i) => arr.slice(i * size, i * size + size));
}

export function randomFromArray<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
}

export function intersect<T>(a: T[], b: T[]): T[] {
    return a.filter(e => b.includes(e));
}

export function maxBy<T>(arr: T[], fn: (el: T) => number) {
    return arr.reduce((prev, current) => (prev && fn(prev) > fn(current)) ? prev : current, undefined as T);
}

export function minBy<T>(arr: T[], fn: (el: T) => number) {
    return arr.reduce((prev, current) => (prev && fn(prev) < fn(current)) ? prev : current, undefined as T);
}

export function sum(arr: number[]) {
    return arr.reduce((total, next) => total + next, 0);
}

export function product(arr: number[]) {
    return arr.reduce((total, next) => total * next, 1);
}

type SupportsDistinct<T, TArray> = {filter: (fn: (el: T, i: number) => boolean) => TArray, indexOf: (el: T) => number};
export function distinct<T, TArray extends SupportsDistinct<T, TArray>>(arr: TArray): TArray {
    return arr.filter((el, i) => arr.indexOf(el) === i);
}

export function intersection<T>(arr1: T[], arr2: T[]) {
    return arr1.filter(e => arr2.includes(e));
}

export function indicesOf(needle: string, haystack: string) {
    const indices = [];
    for (let i = 0; i < haystack.length; i++)
        if (haystack[i] == needle)
            indices.push(i);
    return indices;
}

export function isNumber(obj: any): obj is number {
    return Number.isFinite(obj);
}

export function isInteger(str: string): number | false {
    const parsed = +str;
    if (Number.isNaN(parsed) || str === "")
        return false;
    return parsed;
}

export function assertNotFalsy<T>(obj: T | undefined): T {
    if (!obj)
        throw new Error(`Falsy value asserted to be not falsy: ${obj}`);
    return obj;
}

export function stringToCharDict(str: string): Record<string, number> {
    const dict: Record<string, number> = {};
    for (const c of str) {
        if (!(c in dict))
            dict[c] = 0;
        dict[c]++;
    }
    return dict;
}

export function leastCommonMultipleArray(arr: number[]): number {
    if (arr.length == 0)
        throw new Error("Empty array passed");
    arr.sort((a, b) => a - b);
    let multiple = arr[0];
    for (const a of arr.slice(1))
        multiple = leastCommonMultiple(multiple, a);
    return multiple;
}

export function leastCommonMultiple(a: number, b: number): number {
    return Math.abs(a) * (Math.abs(b) / greatestCommonDivisor(a, b));
}

export function greatestCommonDivisor(a: number, b: number): number {
    return b == 0 ? a : greatestCommonDivisor(b, a % b);
}

export enum Direction {
    Up,
    Right,
    Down,
    Left,
}

export function dirToStr(dir: Direction) {
    switch (dir) {
        case Direction.Up: return "^";
        case Direction.Right: return ">";
        case Direction.Down: return "v";
        case Direction.Left: return "<";
    }
}

export function opposite(dir: Direction) {
    return turnClockwise(dir, 2);
}

export function turnClockwise(dir: Direction, times: number = 1) {
    return ((dir + times + 4) % 4) as Direction
}

export function fourAround(x: number, y: number): [x: number, y: number][] {
    return [
        [x, y - 1],
        [x + 1, y],
        [x, y + 1],
        [x - 1, y],
    ];
}

export function eightAround(x: number, y: number): [x: number, y: number][] {
    return [
        [x,     y - 1],
        [x + 1, y - 1],
        [x + 1, y],
        [x + 1, y + 1],
        [x,     y + 1],
        [x - 1, y + 1],
        [x - 1, y],
        [x - 1, y - 1],
    ];
}

export function setCharAt(str: string, index: number, chr: string) {
    if (index > str.length - 1 || index < 0)
        return str;
    return str.substring(0, index) + chr + str.substring(index + 1);
}

export function getDistinctPairs<T>(array: T[]): [a: T, b: T][] {
    const pairs: ([a: T, b: T])[] = [];
    for (let i = 0; i < array.length - 1; i++)
        for (let j = i + 1; j < array.length; j++)
            pairs.push([array[i], array[j]]);
    return pairs;
}

export function manhattanDistance(a: Position, b: Position) {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function getShortestPathAStar(
    from: Position,
    to: Position,
    neighbours: (from: Position) => Position[],
    heur: (from: Position) => number,
    costOfStep: (a: Position, b: Position, goal: Position) => number
): Position[] {
    return getShortestStatePathAStar<Position>(from, to, neighbours, heur, costOfStep, positionsEqual);
}

export function getShortestStatePathAStar<TState>(
    from: TState,
    to: TState,
    neighbours: (from: TState) => TState[],
    heur: (from: TState) => number,
    costOfStep: (a: TState, b: TState, goal: TState) => number,
    equal: (a: TState, b: TState) => boolean,
): TState[] {
    const openSet: AStarNode<TState>[] = [{ item: from, gScore: 0, fScore: heur(from) }];
    const explored: AStarNode<TState>[] = [openSet[0]];

    while (openSet.length > 0) {
        const current = minBy(openSet, p => p.fScore);
        if (equal(current.item, to)) {
            const path: TState[] = [];
            const endNode = explored.find(p => equal(p.item, to));
            if (!endNode)
                throw new Error("something's up");
            let node = endNode;
            while (node.cameFrom) {
                path.splice(0, 0, node.item);
                node = node.cameFrom;
            }
            return path;
        }

        const currentIndex = openSet.findIndex(p => equal(p.item, current.item));
        openSet.splice(currentIndex, 1);
        for (const neighbour of neighbours(current.item)) {
            const newG = current.gScore + costOfStep(current.item, neighbour, to);
            if (!Number.isFinite(newG))
                continue;
            let exploredNeighbour = explored.find(p => equal(p.item, neighbour));
            if (!exploredNeighbour) {
                exploredNeighbour = { item: neighbour, gScore: Infinity, fScore: Infinity };
                explored.push(exploredNeighbour);
            }
            if (newG < exploredNeighbour.gScore) {
                exploredNeighbour.cameFrom = current;
                exploredNeighbour.gScore = newG;
                exploredNeighbour.fScore = newG + heur(neighbour);
                if (!openSet.some(p => equal(p.item, neighbour)))
                    openSet.push(exploredNeighbour);
            }
        }
    }

    throw new Error("no path found");
}

export function positionsEqual(a: Position, b: Position) {
    return a.x == b.x && a.y == b.y;
}

export function arraysEqual<T>(a: T[], b: T[]) {
    return a.every((o, i) => o == b[i]);
}

export function arrayFindEntryFromBack<T>(array: T[], predicate: (el: T) => boolean, offset: number = 0): [index: number, el: T] | undefined {
    for (let i = array.length - offset - 1; i >= 0; i--) {
        const el = array[i];
        if (predicate(el))
            return [i, el];
    }
}

export function stepsInDirection(pos: Position, dir: Direction, steps: number = 1): Position {
    switch (dir) {
        case Direction.Up: return { x: pos.x, y: pos.y - steps };
        case Direction.Right: return { x: pos.x + steps, y: pos.y };
        case Direction.Down: return { x: pos.x, y: pos.y + steps };
        case Direction.Left: return { x: pos.x - steps, y: pos.y };
    }
}

export function getDiffs(numbers: number[]): number[] {
    return numbers.slice(0, -1).map((n, i) => numbers[i + 1] - n);
}

export function remove<T>(array: T[], el: T) {
    const i = array.indexOf(el);
    if (i !== -1)
        removeAt(array, i);
}

export function removeAt<T>(array: T[], i: number): T {
    return array.splice(i, 1)[0];
}

export function insertAt<T>(array: T[], element: T, i: number) {
    array.splice(i, 0, element);
}

export function swapPositions<T>(array: T[], i1: number, i2: number) {
    const e2 = removeAt(array, i2);
    const e1 = removeAt(array, i1);
    insertAt(array, e2, i1);
    insertAt(array, e1, i2);
}

export function compareRanges(a: RangeT, b: RangeT) {
    if (a.from !== b.from)
        return a.from - b.from;
    return a.to - b.to;
}

export function mergeRanges(ranges: RangeT[]) {
    if (ranges.length === 0)
        return [];

    const sorted = ranges.toSorted(compareRanges);
    const merged: RangeT[] = [sorted[0]];

    for (let i = 1; i < sorted.length; i++) {
        const lastMerged = merged.at(-1)!;
        const curr = sorted[i];

        if (curr.from <= lastMerged.to)
            lastMerged.to = Math.max(lastMerged.to, curr.to);
        else
            merged.push(curr);
    }
    return merged;
}
