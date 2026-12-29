
import { useEffect, useRef, useState } from "react";
import { getCrops } from "../api/cropsApi";
import { analyzeLeaf } from "../api/predictionsApi";
import {
  getErrorMessage,
  getFieldErrors,
} from "../api/axiosClient";
import { useToast } from "../components/Toast";
import { validateImageFile } from "../utils/validators";
import FormField from "../components/FormField";
import Loader from "../components/Loader";
import ResultCard from "../components/ResultCard";

export default function Analyze() {
  const toast = useToast();
  const inputRef = useRef(null);

  const [crops, setCrops] = useState([]);
  const [cropsLoading, setCropsLoading] = useState(true);
  const [cropsFailed, setCropsFailed] = useState(false);
  const [cropId, setCropId] = useState("");

  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [fileError, setFileError] = useState("");
  const [dragging, setDragging] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [formError, setFormError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadCrops() {
      try {
        const data = await getCrops();

        if (active) {
          setCrops(Array.isArray(data) ? data : []);
          setCropsFailed(false);
        }
      } catch {
        if (active) {
          setCropsFailed(true);
        }
      } finally {
        if (active) {
          setCropsLoading(false);
        }
      }
    }

    loadCrops();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return undefined;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleFile(selectedFile) {
    if (!selectedFile) return;

    const error = validateImageFile(selectedFile);

    setFileError(error);
    setFormError("");
    setResult(null);

    if (error) {
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setFile(selectedFile);
  }

  function handleFileChange(event) {
    handleFile(event.target.files?.[0]);
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);

    const droppedFile = event.dataTransfer.files?.[0];
    handleFile(droppedFile);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (analyzing) return;

    if (!file) {
      setFileError("Please select a leaf image first.");
      return;
    }

    setAnalyzing(true);
    setFormError("");
    setResult(null);

    try {
      const prediction = await analyzeLeaf({
        image: file,
        cropId: cropId || undefined,
      });

      setResult(prediction);
      toast?.success("Leaf analysis completed successfully.");
    } catch (error) {
      const fieldErrors = getFieldErrors(error);

      if (fieldErrors.image) {
        setFileError(fieldErrors.image);
      }

      if (error?.response?.data?.error?.code === "ai_service_error") {
        setFormError(
          "The AI service is temporarily unavailable. Please try again later."
        );
      } else {
        setFormError(
          fieldErrors._form ||
            getErrorMessage(error, "Analysis failed. Please try again.")
        );
      }

      toast?.error("Unable to analyze the leaf.");
    } finally {
      setAnalyzing(false);
    }
  }

  function handleReset() {
    setResult(null);
    setFile(null);
    setFileError("");
    setFormError("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Analyze a Leaf
        </h1>

        <p className="mt-2 text-gray-600">
          Upload a clear leaf image to identify possible diseases using AI.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7"
      >
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Select Crop
          </h2>

          <p className="mb-3 mt-1 text-sm text-gray-500">
            Selecting a crop helps improve prediction accuracy.
          </p>

          {cropsLoading ? (
            <Loader label="Loading crops..." />
          ) : (
            <FormField
              label="Crop (Optional)"
              name="crop"
              as="select"
              value={cropId}
              onChange={(event) => setCropId(event.target.value)}
              disabled={cropsFailed}
            >
              <option value="">Select a crop (optional)</option>

              {crops.map((crop) => (
                <option key={crop.id} value={crop.id}>
                  {crop.name}
                </option>
              ))}
            </FormField>
          )}

          {cropsFailed && (
            <p className="mt-2 text-sm text-amber-700">
              Could not load crops. You can still analyze without selecting one.
            </p>
          )}
        </div>

        <div className="mb-6">
          <h2 className="mb-2 text-lg font-semibold text-gray-900">
            Upload Leaf Image
          </h2>

          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`rounded-xl border-2 border-dashed p-6 text-center transition ${
              dragging
                ? "border-agri-600 bg-agri-50"
                : "border-gray-300 bg-gray-50"
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png"
              onChange={handleFileChange}
              className="sr-only"
              id="leaf-image"
            />

            <label
              htmlFor="leaf-image"
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-agri-700 px-5 py-2.5 font-medium text-white hover:bg-agri-800"
            >
              Choose Image
            </label>

            <p className="mt-3 text-sm text-gray-600">
              Or drag and drop your image here.
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Supported formats: JPG, PNG. Maximum size: 5 MB.
            </p>
          </div>

          {fileError && (
            <p role="alert" className="mt-2 text-sm text-red-600">
              {fileError}
            </p>
          )}
        </div>

        {previewUrl && (
          <div className="mb-6">
            <h3 className="mb-2 font-semibold text-gray-800">
              Image Preview
            </h3>

            <div className="relative max-w-md">
              <img
                src={previewUrl}
                alt="Selected leaf preview"
                className="max-h-80 w-full rounded-xl border border-gray-200 object-contain"
              />

              <button
                type="button"
                onClick={handleReset}
                disabled={analyzing}
                className="mt-3 min-h-11 rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
              >
                Remove Image
              </button>
            </div>
          </div>
        )}

        {formError && (
          <p
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={!file || Boolean(fileError) || analyzing}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-agri-700 px-6 py-3 font-semibold text-white hover:bg-agri-800 focus:outline-none focus:ring-2 focus:ring-agri-600 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {analyzing ? "Analyzing..." : "Analyze Leaf"}
        </button>

        {analyzing && (
          <p className="mt-3 text-sm text-gray-500">
            Analysis may take up to 30 seconds. Please wait.
          </p>
        )}
      </form>

      {result && (
        <ResultCard
          prediction={result}
          onAnalyzeAnother={handleReset}
        />
      )}
    </main>
  );
}
