<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContentModel;
use App\Support\ContentSchema;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/** One CRUD controller for every section defined in config/portfolio.php. */
class ContentController extends Controller
{
    private function config(string $collection): array
    {
        return ContentSchema::collection($collection) ?? abort(404, 'Unknown section');
    }

    /** @return class-string<ContentModel> */
    private function model(string $collection): string
    {
        return $this->config($collection)['model'];
    }

    public function index(string $collection): JsonResponse
    {
        return response()->json($this->model($collection)::ordered()->get());
    }

    public function store(Request $request, string $collection): JsonResponse
    {
        $model = $this->model($collection);
        $data = $this->validated($request, $collection);
        $data['position'] = ($model::max('position') ?? -1) + 1;

        return response()->json($model::create($data), 201);
    }

    public function update(Request $request, string $collection, int $id): JsonResponse
    {
        $item = $this->model($collection)::findOrFail($id);
        $item->update($this->validated($request, $collection));

        return response()->json($item->fresh());
    }

    public function destroy(string $collection, int $id): JsonResponse
    {
        $this->model($collection)::findOrFail($id)->delete();

        return response()->json(['ok' => true]);
    }

    public function reorder(Request $request, string $collection): JsonResponse
    {
        $ids = $request->validate(['ids' => ['required', 'array'], 'ids.*' => ['integer']])['ids'];
        $model = $this->model($collection);
        DB::transaction(function () use ($ids, $model) {
            foreach ($ids as $i => $id) {
                $model::whereKey($id)->update(['position' => $i]);
            }
        });

        return response()->json(['ok' => true]);
    }

    private function validated(Request $request, string $collection): array
    {
        $fields = $this->config($collection)['fields'];
        $rules = ContentSchema::rules($fields) + ['visible' => ['nullable', 'boolean']];
        $input = $request->validate($rules, [], ContentSchema::attributes($fields));
        $data = ContentSchema::clean($fields, $input);

        // Drop references to rows that no longer exist.
        foreach ($fields as $f) {
            if ($f['type'] === 'ref' && $data[$f['key']]) {
                $target = ContentSchema::collection($f['collection'])['model'];
                if (! $target::whereKey($data[$f['key']])->exists()) {
                    $data[$f['key']] = null;
                }
            }
        }
        $data['visible'] = $request->boolean('visible', true);

        return $data;
    }
}
