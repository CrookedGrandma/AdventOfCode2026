import {Handler} from "../handler.ts";
import {chunkIntoSize, distinct, sum} from "../util.ts";

export class H4 extends Handler {
    runA(input: string[]): Output {
        const instructions = this.input.map((code, i) => {
            const instr = this.findMinInstr(code);
            console.log(`${i + 1} / ${this.input.length}:`,
                code + " ".repeat(10 - code.length),
                "--",
                instr);
            return instr;
        });
        const lengths = instructions.map(i => i.length);
        return sum(lengths);
    }

    runB(input: string[]): Output | undefined {
        const code = this.input.join("");
        console.log("Length of code:", code.length);
        return this.findMinInstrLen2(code);
    }

    findMinInstr(code: string): string {
        // max size in true input is 8, example input 10
        let charset = distinct(code.split("")).filter(c => c !== "?");
        if (charset.length === 0)
            charset = ["r"];

        const nodes: string[] = [...charset];
        while (nodes.length > 0) {
            const instr = nodes.shift()!;
            const result = this.doesProduce(instr, code);
            if (result === ProduceResult.Cannot) {
                continue;
            }
            if (result === ProduceResult.DoesNot) {
                if (instr.length >= code.length) {
                    continue;
                }
                const children = charset.map(c => instr + c);
                nodes.push(...children);
            }
            if (result === ProduceResult.Does) {
                return instr;
            }
        }
        throw new Error(`Could not find fitting instruction for code ${code} with charset '${charset.join("")}'`);
    }

    doesProduce(instr: string, code: string): ProduceResult {
        const repeats = Math.ceil(code.length / instr.length);
        const produced = instr.repeat(repeats).slice(0, code.length);
        for (let i = 0; i < instr.length; i++) {
            const desiredChar = code[i];
            if (produced[i] !== desiredChar && desiredChar !== "?")
                return ProduceResult.Cannot;
        }
        for (let i = instr.length; i < produced.length; i++) {
            const desiredChar = code[i];
            if (produced[i] !== desiredChar && desiredChar !== "?")
                return ProduceResult.DoesNot;
        }
        return ProduceResult.Does;
    }

    findMinInstrLen2(code: string): number {
        let answer = code.length;
        const chars = code.split("");
        for (let length = code.length - 1; length > 0; length--) {
            const chunks = chunkIntoSize(chars, length);
            let possible = true;
            for (let j = 0; j < length; j++) {
                const parts = chunks.map(chunk => chunk[j]).filter(c => !!c);
                if (parts.length <= 1) {
                    break;
                }
                const dist = distinct(parts.filter(c => c !== "?"));
                if (dist.length > 1) {
                    possible = false;
                    break;
                }
            }
            if (possible) {
                answer = length;
            }
        }
        return answer;
    }

}

enum ProduceResult {
    Does,
    DoesNot,
    Cannot,
}