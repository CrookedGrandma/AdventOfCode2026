import {Handler} from "../handler.js";
import {product} from "../util.ts";

export class H1 extends Handler {
    ids: number[];

    constructor(input: string[]) {
        super(input);
        this.ids = this.input.map(i => +i);
    }

    runA(input: string[]): Output {
        return product(this.getNMostCommon(3, true));
    }

    runB(input: string[]): Output | undefined {
        return product(this.getNMostCommon(3, false));
    }

    getNMostCommon(n: number, descending: boolean): number[] {
        const sorted = this.getIdsSortedByOccurrance(descending);
        const topN = sorted.slice(0, n);
        console.log(`Top ${3}:`, topN);
        return topN.map(([id, _]) => id);
    }

    getIdsSortedByOccurrance(descending: boolean): [id: number, count: number][] {
        const counts: Record<number, number> = {};
        for (const id of this.ids) {
            counts[id] = counts[id] ? counts[id] + 1 : 1;
        }
        const compare: Parameters<[string, number][]["toSorted"]>[0] = descending
            ? ([_, c1], [__, c2]) => c2 - c1
            : ([_, c1], [__, c2]) => c1 - c2;
        const sorted = Object.entries(counts).toSorted(compare);
        return sorted.map(([id, count]) => [+id, count]);
    }
}