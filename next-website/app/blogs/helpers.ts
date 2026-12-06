export const helperFns = {
    calcReadingTime:(text: string) : [number, number] => {
        const numWords = text.trim().split(/\s+/).length;

        const minWPM = 200;
        const maxWPM = 250;

        const minTime = Math.ceil(numWords/maxWPM);
        const maxTime = Math.ceil(numWords/minWPM);

        return [Math.max(1, minTime), Math.max(1, maxTime)];
    },
};