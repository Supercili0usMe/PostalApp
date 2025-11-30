from __future__ import annotations
import os
import argparse
from typing import List, Iterable, Tuple

def iter_dir(path: str, include_hidden: bool) -> Iterable[os.DirEntry]:
    try:
        with os.scandir(path) as it:
            entries = [e for e in it if include_hidden or not e.name.startswith('.')]
            entries.sort(key=lambda e: (not e.is_dir(), e.name.lower()))
            for e in entries:
                yield e
    except PermissionError:
        return

def format_size(num_bytes: int) -> str:
    for unit in ('B','KB','MB','GB','TB'):
        if num_bytes < 1024.0:
            return f"{num_bytes:.0f}{unit}"
        num_bytes /= 1024.0
    return f"{num_bytes:.0f}PB"

def build_tree_lines(root: str, max_depth: int|None = None, include_hidden: bool = False, show_sizes: bool = False) -> List[str]:
    root = os.path.abspath(root)
    base_name = os.path.basename(root.rstrip(os.sep)) or root
    lines: List[str] = [f"{base_name}/"]
    prefix_stack: List[str] = []

    def _recurse(current_path: str, depth: int):
        if max_depth is not None and depth > max_depth:
            return
        entries = list(iter_dir(current_path, include_hidden))
        count = len(entries)
        for idx, entry in enumerate(entries):
            is_last = (idx == count - 1)
            branch = "└── " if is_last else "├── "
            # build prefix string from prefix_stack
            prefix = "".join(prefix_stack)
            name = entry.name
            if entry.is_dir(follow_symlinks=False):
                line = f"{prefix}{branch}{name}/"
            else:
                if show_sizes:
                    try:
                        size = entry.stat(follow_symlinks=False).st_size
                        line = f"{prefix}{branch}{name} ({format_size(size)})"
                    except Exception:
                        line = f"{prefix}{branch}{name}"
                else:
                    line = f"{prefix}{branch}{name}"
            lines.append(line)
            # if directory, recurse
            if entry.is_dir(follow_symlinks=False):
                # extend prefix_stack for children:
                if is_last:
                    prefix_stack.append("    ")
                else:
                    prefix_stack.append("│   ")
                _recurse(os.path.join(current_path, entry.name), depth + 1)
                prefix_stack.pop()

    _recurse(root, depth=1)
    return lines

def write_markdown(lines: List[str], out_path: str|None):
    md = "```\n" + "\n".join(lines) + "\n```\n"
    if out_path:
        with open(out_path, "w", encoding="utf-8") as f:
            f.write(md)
        print(f"Saved to {out_path}")
    else:
        print(md)

def main():
    p = argparse.ArgumentParser(description="Generate folder tree in Markdown.")
    p.add_argument("-p", "--path", default=".", help="Folder to scan (default: current dir)")
    p.add_argument("-o", "--output", help="Output markdown file (default: stdout)")
    p.add_argument("--max-depth", type=int, default=None, help="Maximum recursion depth (root depth=1).")
    p.add_argument("--hidden", action="store_true", help="Include hidden files/folders (those starting with .).")
    p.add_argument("--sizes", action="store_true", help="Show file sizes for files.")
    args = p.parse_args()

    target = args.path
    if not os.path.exists(target):
        p.error(f"Path not found: {target}")

    lines = build_tree_lines(target, max_depth=args.max_depth, include_hidden=args.hidden, show_sizes=args.sizes)
    write_markdown(lines, args.output)

if __name__ == "__main__":
    main()