import {Handler} from "../handler.ts";

export class H8 extends Handler {
    seed: string;
    pwStart: number;
    pwLength: number;

    constructor(input: string[]) {
        super(input);
        this.seed = input[0].slice(6);
        this.pwStart = +input[1].slice(16);
        this.pwLength = +input[2].slice(17);
    }

    get pwStringSize(): number {
        return this.pwStart + this.pwLength;
    }

    runA(input: string[]): Output {
        const pwString = this.constructPwString();
        console.log("pwString:", pwString);
        return pwString.slice(this.pwStart - 1, this.pwStringSize - 1);
    }

    runB(input: string[]): Output | undefined {
        this.pwStart += 100000000000000;
        let result = "";
        for (let i = this.pwStart - 1; i < this.pwStringSize - 1; i++) {
            result += this.getCharAt(i);
        }
        return result;
    }

    private constructPwString(): string {
        let pwString = this.seed;
        for (let i = 1;
             pwString.length < this.pwStringSize;
             pwString += pwString.slice(i - 1, 2 * i - 1).split("").reverse().join(""),i++) {
            /* addition done in for declaration */
        }
        return pwString;
    }

    private getCharAt(i: number): string {
        while (i >= this.seed.length) {
            const [iChunk, offset] = this.getChunkAndOffsetFor(i);
            i = (2 * iChunk - 2) - offset;
        }
        return this.seed[i];
    }

    private getChunkAndOffsetFor(i: number): [iChunk: number, offset: number] {
        const base = i - this.seed.length;
        const iChunk = Math.floor((1 + Math.sqrt(1 + 8 * base)) / 2);
        while (iChunk * (iChunk - 1) / 2 > base)
            i--;
        while ((iChunk + 1) * iChunk / 2 <= base)
            i++;
        const offset = base - iChunk * (iChunk - 1) / 2;
        return [iChunk, offset];
    }

}