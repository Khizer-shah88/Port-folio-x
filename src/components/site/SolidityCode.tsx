const token =
  /(\/\/.*|"[^"]*")|\b(pragma|contract|function|constructor|mapping|external|public|payable|immutable|require)\b|\b(uint256|address|bool)\b|\b(\d[\d_]*)\b/g;

const kinds = ["quiet", "word", "type", "number"];

/** Solidity with light syntax colours. */
export function SolidityCode({ code }: { code: string }) {
  const parts: React.ReactNode[] = [];
  let end = 0;
  for (const match of Array.from(code.matchAll(token))) {
    const start = match.index!;
    parts.push(code.slice(end, start));
    parts.push(
      <span key={start} className={`sol-${kinds[match.slice(1).findIndex(Boolean)]}`}>
        {match[0]}
      </span>,
    );
    end = start + match[0].length;
  }
  parts.push(code.slice(end));
  return <code>{parts}</code>;
}
