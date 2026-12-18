import {Handler} from "../handler.ts";
import {distinct} from "../util.ts";

export class H11 extends Handler {
    instructions: Instruction[] = [];

    constructor(input: string[]) {
        super(input);

        for (const line of input) {
            const plusMatch = /acc = acc \+ (-?[0-9]+)( if acc ([><]) (-?[0-9]+))?/.exec(line);
            if (plusMatch) {
                const add = +plusMatch[1];
                const cond = this.getCondition(plusMatch);
                this.instructions.push(new Instruction(true, add, cond));
            }
            else {
                const minMatch = /acc = (-?[0-9]+) - acc( if acc ([><]) (-?[0-9]+))?/.exec(line);
                if (!minMatch) throw new Error(`invalid instr: ${line}`);
                const base = +minMatch[1];
                const cond = this.getCondition(minMatch)
                this.instructions.push(new Instruction(false, base, cond));
            }
        }
    }

    runA(input: string[]): Output {
        return this.runAlgorithm(2026);
    }

    runB(input: string[]): Output | undefined {
        const result = this.runReverse(2026);
        console.log("Found", result.length, "answers");
        // for (const r of result) {
        //     console.log(r, "produces", this.runAlgorithm(r));
        // }
        return result.length;
    }

    private getCondition(plusMatch: RegExpExecArray): Condition | undefined {
        if (!plusMatch[2]) {
            return;
        }
        const threshold = +plusMatch[4];
        return {operatorIsBigger: plusMatch[3] === ">", threshold};
    }

    private runAlgorithm(start: number, instructions?: Instruction[]): number {
        let acc = start;
        for (const instr of instructions || this.instructions) {
            acc = instr.process(acc);
        }
        return acc;
    }

    private runReverse(start: number): Int32Array {
        let accs = new Int32Array([start]);
        for (let i = this.instructions.length - 1; i >= 0; i--) {
            console.log("Instruction", i + 1, "of", this.instructions.length, "-- options:", accs.length);
            const instr = this.instructions[i];
            const result = new Int32Array(accs.length * 2);
            accs.forEach((acc, j) => instr.addReverse(acc, result, j));
            const zeroWorks = this.runAlgorithm(0, this.instructions.slice(i)) === 2026;
            if (zeroWorks)
                accs = result.filter((a, i) => a !== 0 || result.indexOf(0) === i);
            else
                accs = result.filter(a => a !== 0);

            // check
            // console.log("Current accs:", accs.toSorted());
            // const lastBit = this.instructions.slice(i);
            // const incorrect = accs.map(a => [a, this.runAlgorithm(a, lastBit)] as [number, number])
            //     .filter(([_, r]) => r !== start);
            // if (incorrect.length > 0) {
            //     console.log("Error made at instruction", i + 1);
            //     console.log("Incorrect instructions calculated:");
            //     for (const inc of incorrect) {
            //         console.log(inc);
            //     }
            //     console.log("oepsie");
            // }
        }
        return accs;
    }

}

type Condition = {
    operatorIsBigger: boolean;
    threshold: number;
};

class Instruction {
    isPlus: boolean;
    constant: number;
    cond?: Condition;
    private readonly condition?: (a: number) => boolean;

    constructor(isPlus: boolean, constant: number, cond?: Condition) {
        this.isPlus = isPlus;
        this.constant = constant;
        this.cond = cond;
        if (cond) {
            this.condition = cond.operatorIsBigger
                ? a => a > cond.threshold
                : a => a < cond.threshold;
        }
    }

    process(acc: number): number {
        if (this.condition && !this.condition(acc))
            return acc;
        return this.isPlus
            ? acc + this.constant
            : this.constant - acc;
    }

    addReverse(acc: number, appendTo: Int32Array, i: number) {
        const reversed = this.isPlus
            ? acc - this.constant
            : this.constant - acc;

        if (this.process(acc) == acc)
            appendTo[2*i] = acc;
        if (this.process(reversed) == acc)
            appendTo[2*i+1] = (reversed);
    }
}
