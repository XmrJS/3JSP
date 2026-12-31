"""Compare two equally sized 8-bit RGB/RGBA captures, no registration or rescaling."""
import argparse
from PIL import Image, ImageChops

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source")
    parser.add_argument("target")
    parser.add_argument("output", help="new PNG showing absolute channel differences at 8x")
    args = parser.parse_args()
    with Image.open(args.source) as a, Image.open(args.target) as b:
        if a.size != b.size or a.mode != b.mode or a.mode not in ("RGB", "RGBA"):
            parser.error("Use matching dimensions and matching RGB or RGBA mode")
        if a.info.get("icc_profile") != b.info.get("icc_profile"):
            parser.error("Convert both captures to the same color profile before comparison")
        diff = ImageChops.difference(a, b)
        channels = diff.split()
        peak = channels[0]
        for ch in channels[1:]:
            peak = ImageChops.lighter(peak, ch)
        changed = a.width * a.height - peak.histogram()[0]
        total = sum(i * n for ch in channels for i, n in enumerate(ch.histogram()))
        mean = total / (a.width * a.height * len(channels))
        print(f"pixels changed={changed}/{a.width*a.height} max={peak.getextrema()[1]} mean_abs_channel={mean:.9g}")
        with open(args.output, "xb") as fp:
            peak.point(lambda p: min(255,p*8)).save(fp, format="PNG")
        return int(changed > 0)

if __name__ == "__main__":
    raise SystemExit(main())
