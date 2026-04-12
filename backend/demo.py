
from pipeline import run_pipeline


def main():
    print("=== Talk to Data Demo ===")


    while True:
        question = input("\nAsk: ")
        result = run_pipeline(question)
        if not result["success"]:
            print("❌", result["error"])
            continue
        print("\nSQL:\n", result["sql"])
        print("\nData:\n", result["data"])
        print("\nExplanation:\n", result["explanation"])
        print("\nConfidence:", result["confidence"])

if __name__ == "__main__":
    main()