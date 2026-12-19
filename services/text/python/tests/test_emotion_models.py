from pathlib import Path

from text_service.application.services.emotion_models import EMOTIONS, parse_tsv


def test_goemotions_tsv_parses_multiple_emotions(tmp_path: Path) -> None:
    dataset = tmp_path / "sample.tsv"
    dataset.write_text("I am thrilled and grateful\t13,15\tcomment-1\n", encoding="utf-8")
    texts, labels = parse_tsv(dataset)
    assert texts == ["I am thrilled and grateful"]
    assert labels == [["excitement", "gratitude"]]


def test_empty_goemotions_label_maps_to_neutral(tmp_path: Path) -> None:
    dataset = tmp_path / "neutral.tsv"
    dataset.write_text("Nothing much to add\t\tcomment-2\n", encoding="utf-8")
    texts, labels = parse_tsv(dataset)
    assert texts == ["Nothing much to add"]
    assert labels == [["neutral"]]


def test_emotion_taxonomy_has_28_labels() -> None:
    assert len(EMOTIONS) == 28
    assert "anger" in EMOTIONS
    assert "fear" in EMOTIONS
    assert "excitement" in EMOTIONS
    assert "neutral" in EMOTIONS
