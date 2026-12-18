import {Handler} from "../handler.ts";
import {removeAt} from "../util.ts";

type ExactLocation = {label: string, x: number, y: number};
type RelativeLocation = {label: string, reference: string, dx: number, dy: number};
type BetweenLocation = {label: string, reference1: string, reference2: string};
type Instruction = ExactLocation | RelativeLocation | BetweenLocation;

function isRelative(instruction: Instruction): instruction is RelativeLocation {
    return "reference" in instruction;
}
function isBetween(instruction: Instruction): instruction is BetweenLocation {
    return "reference1" in instruction;
}

export class H7 extends Handler {
    instructions: Map<string, Instruction>;

    constructor(input: string[]) {
        super(input);
        this.instructions = this.parseInstructions(this.input);
    }

    runA(input: string[]): Output {
        const shovel = this.find("SHOVEL");
        return `${shovel.x},${shovel.y}`;
    }

    runB(input: string[]): Output | undefined {
        // LMAO doesn't work. Have to work out positions from others that are relative to X's relatives.
        const x = this.find("X");
        return `${x.x},${x.y}`;
    }

    private parseInstructions(input: string[]): Map<string, Instruction> {
        const instructions: Instruction[] = input.map(line => {
            const exactReg = /([A-Z]+) is at ([0-9]+),([0-9]+)/.exec(line);
            if (exactReg) {
                return {label: exactReg[1], x: +exactReg[2], y: +exactReg[3]};
            }
            const relativeReg = /([A-Z]+) is ([+-][0-9]+),([+-][0-9]+) from ([A-Z]+)/.exec(line);
            if (relativeReg) {
                return {label: relativeReg[1], reference: relativeReg[4], dx: +relativeReg[2], dy: +relativeReg[3]};
            }
            const betweenReg = /([A-Z]+) is between ([A-Z]+) and ([A-Z]+)/.exec(line);
            if (betweenReg) {
                return {label: betweenReg[1], reference1: betweenReg[2], reference2: betweenReg[3]};
            }
            throw new Error(`Invalid instruction: ${line}`);
        });
        const entries = instructions.map(i => [i.label, i] as [string, Instruction]);
        return new Map(entries);
    }

    private find(targetNode: string): Position {
        const relevant = this.getRelevantInstructions(this.instructions, targetNode);
        const positions = this.constructLocations(relevant);
        return positions.get(targetNode)!;
    }

    private getRelevantInstructions(map: Map<string, Instruction>, targetNode: string): Map<string, Instruction> {
        const result = new Map();
        const nodes = [targetNode];
        while (nodes.length > 0) {
            const node = nodes.pop()!;
            if (result.has(node))
                continue;

            const instruction = map.get(node);
            if (!instruction) throw new Error(`wat de hek, node ${node} not found`);

            result.set(node, instruction);

            if (isRelative(instruction)) {
                nodes.push(instruction.reference);
            }
            if (isBetween(instruction)) {
                nodes.push(instruction.reference1, instruction.reference2);
            }
        }
        return result;
    }

    private constructLocations(map: Map<string, Instruction>): Map<string, Position> {
        const instructions = Array.from(map.values());
        const positions = new Map<string, Position>();

        console.log("Starting number of instructions:", instructions.length);

        let i = 0;
        let pass = 0;
        let instructionsLeftAfterPass = instructions.length;
        while (instructions.length > 0) {
            if (i >= instructions.length) {
                i = 0;
                pass++;
                if (instructionsLeftAfterPass === instructions.length) {
                    console.log(instructions);
                    throw new Error("Cannot resolve all positions.");
                }
                instructionsLeftAfterPass = instructions.length;
                console.log(`Instructions left after pass ${pass}:`, instructionsLeftAfterPass);
            }

            const inst = instructions[i];
            if (isRelative(inst)) {
                const refPos = positions.get(inst.reference);
                if (!refPos) {
                    i++;
                    continue;
                }
                positions.set(inst.label, {x: refPos.x + inst.dx, y: refPos.y + inst.dy});
            }
            else if (isBetween(inst)) {
                const refPos1 = positions.get(inst.reference1);
                const refPos2 = positions.get(inst.reference2);
                if (!refPos1 || !refPos2) {
                    i++;
                    continue;
                }
                positions.set(inst.label, {x: (refPos1.x + refPos2.x) / 2, y: (refPos1.y + refPos2.y) / 2});
            }
            else {
                positions.set(inst.label, {x: inst.x, y: inst.y});
            }
            removeAt(instructions, i);
        }

        return positions;
    }
}