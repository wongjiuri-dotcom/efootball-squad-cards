import io
import json
import os
import re
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path
from PIL import Image

DOCX_PATH = Path(
    r"C:\Users\PC\.gemini\antigravity\brain\0d2299aa-c471-4d8b-86d1-0b6d3d99934d\.user_uploaded\media_1798697583295_421f7d84.docx"
)
PROJECT_ROOT = Path(r"C:\Users\PC\.gemini\antigravity\scratch\efootball-squad-cards")
CARDS_DIR = PROJECT_ROOT / "public" / "cards"
DATA_DIR = PROJECT_ROOT / "public" / "data"

PLAYERS_META = [
    {
        "media": "word/media/image1.jpeg",
        "out": "p01-nesta.jpeg",
        "id": "p01-nesta",
        "personId": "nesta",
        "name": "亚利桑德罗.内斯塔",
        "cardName": "Alessandro Nesta",
        "edition": None,
        "ovr": 105,
        "position": "CB",
        "rarity": "epic-green",
        "slot": "LCB",
        "needsDataFix": False,
    },
    {
        "media": "word/media/image2.jpeg",
        "out": "p02-dashi.jpeg",
        "id": "p02-dashi",
        "personId": "dashi",
        "name": "大师",
        "cardName": "Big Cé Cé",
        "edition": None,
        "ovr": 111,
        "position": "AMF",
        "rarity": "bigtime-purple",
        "slot": "RAMF",
        "needsDataFix": False,
    },
    {
        "media": "word/media/image3.png",
        "out": "p03-wangdao.png",
        "id": "p03-wangdao",
        "personId": "wangdao",
        "name": "王导",
        "cardName": "Wang",
        "edition": None,
        "ovr": 113,
        "position": "LB",
        "rarity": "epic-green",
        "slot": "LB",
        "needsDataFix": False,
    },
    {
        "media": "word/media/image4.jpeg",
        "out": "p04-chenxueshen.jpeg",
        "id": "p04-chenxueshen",
        "personId": "chenxueshen",
        "name": "陈穴深",
        "cardName": "Chen",
        "edition": None,
        "ovr": 115,
        "position": "CMF",
        "rarity": "epic-green",
        "slot": "RCM",
        "needsDataFix": False,
    },
    {
        "media": "word/media/image5.png",
        "out": "p05-jianglinhong.png",
        "id": "p05-jianglinhong",
        "personId": "jianglinhong",
        "name": "蒋林宏",
        "cardName": "Jiang.",
        "edition": None,
        "ovr": 108,
        "position": "RB",
        "rarity": "epic-green",
        "slot": "RB",
        "needsDataFix": False,
    },
    {
        "media": "word/media/image6.jpeg",
        "out": "p06-huanghaoji.jpeg",
        "id": "p06-huanghaoji",
        "personId": "huanghaoji",
        "name": "黄号机",
        "cardName": "Huang",
        "edition": None,
        "ovr": 106,
        "position": "CB",
        "rarity": "bigtime-purple",
        "slot": "RCB",
        "needsDataFix": False,
    },
    {
        "media": "word/media/image8.png",
        "out": "p07-yang-def.png",
        "id": "p07-yang-def",
        "personId": "yang",
        "name": "杨",
        "cardName": "Yang",
        "edition": "防守版",
        "ovr": 101,
        "position": "GK",
        "rarity": "epic-green",
        "slot": "GK",
        "needsDataFix": False,
    },
    {
        "media": "word/media/image9.png",
        "out": "p08-zhang.png",
        "id": "p08-zhang",
        "personId": "zhang",
        "name": "张",
        "cardName": "Zhang",
        "edition": None,
        "ovr": 120,
        "position": "AMF",
        "rarity": "epic-green",
        "slot": "LAMF",
        "needsDataFix": False,
    },
    {
        "media": "word/media/image10.png",
        "out": "p09-haoge.png",
        "id": "p09-haoge",
        "personId": "haoge",
        "name": "豪哥",
        "cardName": "Haaoo",
        "edition": None,
        "ovr": 120,
        "position": "CF",
        "rarity": "showtime-blue",
        "slot": "LCF",
        "needsDataFix": False,
    },
    {
        "media": "word/media/image11.png",
        "out": "p10-li.png",
        "id": "p10-li",
        "personId": "li",
        "name": "李",
        "cardName": "Li, Three",
        "edition": None,
        "ovr": 103,
        "position": "CF",
        "rarity": "epic-green",
        "slot": "RCF",
        "needsDataFix": False,
    },
    {
        "media": "word/media/image12.png",
        "out": "p11-zhao-bt.png",
        "id": "p11-zhao-bt",
        "personId": "zhao",
        "name": "赵军师",
        "cardName": "Zhao",
        "edition": "2020大时刻",
        "ovr": 104,
        "position": "DMF",
        "rarity": "bigtime-gold",
        "slot": "LDM",
        "needsDataFix": False,
    },
    {
        "media": "word/media/image13.jpeg",
        "out": "p12-modric.jpeg",
        "id": "p12-modric",
        "personId": "modric",
        "name": "莫德里奇",
        "cardName": "Modric",
        "edition": None,
        "ovr": 125,
        "position": "CMF",
        "rarity": "legend-fire",
        "slot": None,
        "needsDataFix": False,
    },
    {
        "media": "word/media/image14.png",
        "out": "p13-zhangzhang.png",
        "id": "p13-zhangzhang",
        "personId": "zhangzhang",
        "name": "张张",
        "cardName": "Double",
        "edition": None,
        "ovr": 107,
        "position": "CB",
        "rarity": "epic-green",
        "slot": None,
        "needsDataFix": False,
    },
    {
        "media": "word/media/image15.png",
        "out": "p14-yang-off.png",
        "id": "p14-yang-off",
        "personId": "yang",
        "name": "杨",
        "cardName": "Yang",
        "edition": "进攻版",
        "ovr": 101,
        "position": "GK",
        "rarity": "epic-green",
        "slot": None,
        "needsDataFix": False,
    },
    {
        "media": "word/media/image16.png",
        "out": "p15-zhao-109.png",
        "id": "p15-zhao-109",
        "personId": "zhao",
        "name": "赵军师",
        "cardName": "Zhao",
        "edition": "109指挥官",
        "ovr": 109,
        "position": "DMF",
        "rarity": "epic-green",
        "slot": None,
        "needsDataFix": True,
    },
]

STAT_KEY_MAP = {
    "紧密控球": "tightPossession",
    "地面传球": "lowPass",
    "空中传球": "loftedPass",
    "头球": "heading",
    "射门": "finishing",
    "罚定位球": "setPiece",
    "弧线球": "curl",
    "进攻意识": "offensiveAwareness",
    "防守意识": "defensiveAwareness",
    "防守参与度": "defensiveEngagement",
    "盘球": "dribbling",
    "控球": "ballControl",
    "积极性": "aggression",
    "铲球": "tackling",
    "体力": "stamina",
    "速度": "speed",
    "加速": "acceleration",
    "跳起": "jumping",
    "脚下力量": "kickingPower",
    "身体接触": "physicalContact",
    "平衡": "balance",
    "守门意识": "gkAwareness",
    "守门接球": "gkCatching",
    "守门臂展": "gkReach",
    "守门扑救": "gkParrying",
    "守门反应": "gkReflexes",
}

MODEL_KEY_MAP = {
    "伸腿覆盖直径": "legCoverage",
    "腿长等效身高": "legLengthHeight",
    "上肢覆盖直径": "armCoverage",
    "驱赶碰撞直径": "torsoCollision",  # typo fix from original doc
    "躯干碰撞直径": "torsoCollision",
    "跳跃高度": "jumpHeight",
}


def parse_cm(val: str) -> int:
    m = re.search(r"(\d+)", val)
    if not m:
        raise ValueError(f"Cannot parse cm value: {val!r}")
    return int(m.group(1))


def main() -> None:
    CARDS_DIR.mkdir(parents=True, exist_ok=True)
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    with zipfile.ZipFile(DOCX_PATH) as z:
        # 1. Extract images losslessly
        for meta in PLAYERS_META:
            data = z.read(meta["media"])
            out_path = CARDS_DIR / meta["out"]
            out_path.write_bytes(data)
            im = Image.open(io.BytesIO(data))
            print(f"Extracted {meta['out']}: {im.size} {im.format}")

        manager_bytes = z.read("word/media/image17.png")
        (CARDS_DIR / "manager-panel.png").write_bytes(manager_bytes)
        mim = Image.open(io.BytesIO(manager_bytes))
        print(f"Extracted manager-panel.png: {mim.size} {mim.format}")

        pitch_bytes = z.read("word/media/image18.png")
        (CARDS_DIR / "original-pitch-ref.png").write_bytes(pitch_bytes)
        pim = Image.open(io.BytesIO(pitch_bytes))
        print(f"Extracted original-pitch-ref.png: {pim.size} {pim.format}")

        # 2. Parse document.xml
        rels_xml = ET.fromstring(z.read("word/_rels/document.xml.rels"))
        rid_map = {el.attrib["Id"]: el.attrib["Target"] for el in rels_xml}

        doc_xml = ET.fromstring(z.read("word/document.xml"))
        ns = {
            "w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
            "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
        }
        body = doc_xml.find("w:body", ns)
        assert body is not None

        elements = list(body)
        media_to_meta = {m["media"].replace("word/", ""): m for m in PLAYERS_META}

        players = []
        default_lineup = {}

        i = 0
        while i < len(elements):
            el = elements[i]
            tag = el.tag.split("}")[-1]
            if tag == "p":
                blips = el.findall(".//a:blip", ns)
                imgs = [
                    rid_map.get(
                        b.attrib.get(
                            "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}embed",
                            "",
                        ),
                        "",
                    )
                    for b in blips
                ]
                matched_meta = None
                for im_ref in imgs:
                    if im_ref in media_to_meta:
                        matched_meta = media_to_meta[im_ref]
                        break

                if matched_meta is not None:
                    title_text = "".join(el.itertext()).strip()
                    style_match = re.search(r"【(.+?)】", title_text)
                    playing_style = style_match.group(1).strip() if style_match else "无风格"

                    # Collect subsequent model table, weak foot, stat table, ST skills
                    model = {}
                    stats = {}
                    wf_usage = 2
                    wf_accuracy = 2
                    st_skills = []

                    j = i + 1
                    tables_seen = 0
                    while j < len(elements):
                        nxt = elements[j]
                        ntag = nxt.tag.split("}")[-1]
                        if ntag == "p":
                            nblips = nxt.findall(".//a:blip", ns)
                            nimgs = [
                                rid_map.get(
                                    b.attrib.get(
                                        "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}embed",
                                        "",
                                    ),
                                    "",
                                )
                                for b in nblips
                            ]
                            if any(
                                r in media_to_meta or r == "media/image17.png"
                                for r in nimgs
                            ):
                                break
                            ntxt = "".join(nxt.itertext()).strip()
                            if "非惯用脚使用频率" in ntxt:
                                m = re.search(r"(\d+)", ntxt)
                                if m:
                                    wf_usage = int(m.group(1))
                            elif "非惯用脚精度" in ntxt:
                                m = re.search(r"(\d+)", ntxt)
                                if m:
                                    wf_accuracy = int(m.group(1))
                            elif re.match(r"st\s*skill", ntxt, re.I):
                                raw = re.sub(
                                    r"^st\s*skill\s*[:：]\s*", "", ntxt, flags=re.I
                                ).strip()
                                st_skills = [
                                    s.strip()
                                    for s in re.split(r"[\s,，/]+", raw)
                                    if s.strip()
                                ]
                        elif ntag == "tbl":
                            tables_seen += 1
                            for tr in nxt.findall("w:tr", ns):
                                cells = [
                                    "".join(tc.itertext()).strip()
                                    for tc in tr.findall("w:tc", ns)
                                ]
                                if tables_seen == 1 and len(cells) >= 2:
                                    k = MODEL_KEY_MAP.get(cells[0].strip())
                                    if k:
                                        model[k] = parse_cm(cells[1])
                                else:
                                    for pair_idx in range(0, len(cells) - 1, 2):
                                        label = cells[pair_idx].strip()
                                        val_str = cells[pair_idx + 1].strip()
                                        if label in STAT_KEY_MAP and val_str:
                                            stats[STAT_KEY_MAP[label]] = int(
                                                re.search(r"(\d+)", val_str).group(1)
                                            )
                        j += 1

                    # Sanity checks
                    assert len(model) == 5, f"{matched_meta['id']} model count {len(model)}: {model}"
                    assert len(stats) == 26, f"{matched_meta['id']} stats count {len(stats)}: {stats}"

                    player = {
                        "id": matched_meta["id"],
                        "personId": matched_meta["personId"],
                        "name": matched_meta["name"],
                        "cardName": matched_meta["cardName"],
                        "edition": matched_meta["edition"],
                        "ovr": matched_meta["ovr"],
                        "position": matched_meta["position"],
                        "playingStyle": playing_style,
                        "rarity": matched_meta["rarity"],
                        "image": f"./cards/{matched_meta['out']}",
                        "weakFootUsage": wf_usage,
                        "weakFootAccuracy": wf_accuracy,
                        "model": model,
                        "stats": stats,
                        "stSkills": st_skills,
                        "needsDataFix": matched_meta["needsDataFix"],
                    }
                    if matched_meta["needsDataFix"]:
                        player["note"] = (
                            "原文档第 29–30 页该卡能力表与模型数据误贴为门将杨的数据，"
                            "请在「制卡与编辑」页重写补录。"
                        )
                    players.append(player)
                    if matched_meta["slot"]:
                        default_lineup[matched_meta["slot"]] = matched_meta["id"]
                    i = j - 1
            i += 1

        assert len(players) == 15, f"Expected 15 players, got {len(players)}"
        assert len(default_lineup) == 11, f"Expected 11 starters, got {len(default_lineup)}"

        squad_data = {
            "version": 1,
            "team": {
                "title": "高中传奇十一人",
                "subtitle": "HIGH SCHOOL LEGENDS · eFootball 纪念册",
                "formation": "4-2-2-2",
            },
            "manager": {
                "name": "传奇主帅",
                "age": 51,
                "nationality": "葡萄牙",
                "avatar": "./cards/manager-avatar.png",
                "preferredStyle": "长传反击",
                "boostAmount": 2,
                "proficiencies": {
                    "控球游戏": 64,
                    "快速反攻": 46,
                    "长传反击": 89,
                    "外侧": 80,
                    "长传球": 53,
                },
            },
            "defaultLineup": default_lineup,
            "players": players,
        }

        out_json = DATA_DIR / "squad.json"
        out_json.write_text(
            json.dumps(squad_data, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        print(f"\nWrote {out_json} with {len(players)} players and {len(default_lineup)} starters.")


if __name__ == "__main__":
    main()
