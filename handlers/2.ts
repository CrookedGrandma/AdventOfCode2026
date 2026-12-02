import {Handler} from "../handler.ts";

export class H2 extends Handler {
    instructions: string[];
    cimap: Record<string, number> = {
        r: 0,
        o: 1,
        y: 2,
        g: 3,
        b: 4,
        v: 5,
    }

    constructor(input: string[]) {
        super(input);
        this.instructions = input[0].split("");
    }

    runA(input: string[]): Output {
        return this.simulate();
    }

    runB(input: string[]): Output | undefined {
        this.instructions.sort((a, b) => this.getSortIndex(b) - this.getSortIndex(a));
        return this.simulate();
    }

    simulate(start: number = 0): number {
        let pos: number = start;
        for (const instruction of this.instructions) {
            const i = this.cimap[instruction];
            const posI = pos % 6;
            let step;
            if (posI == i) {
                step = 6;
            }
            else if (posI < i) {
                step = i - posI;
            }
            else {
                step = i + 6 - posI;
            }
            // console.log("stepping", step);
            pos += step;
        }
        return pos;
    }

    getSortIndex(c: string): number {
        const i = this.cimap[c];
        if (i == 0) return 6;
        return i;
    }
}
