# backend/data/loader.py
import json
from pathlib import Path

# Point to the mock_configs folder
DATA_DIR = Path(__file__).parent / "mock_configs"

def load_mock_data(filename: str):
    """Load any JSON file from the mock_configs folder"""
    file_path = DATA_DIR / filename
    if not file_path.exists():
        raise FileNotFoundError(f"❌ Mock file not found: {filename}\n"
                              f"Make sure the file is in: {file_path}")
    
    with open(file_path, "r", encoding="utf-8") as f:
        return json.load(f)