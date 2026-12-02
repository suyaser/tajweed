// Port of src/screens/Plan.tsx (#/plan, the course map) for phones: the units as a vertical path; the open one shows
// its lessons and finale.
import 'package:flutter/material.dart';

import '../app/router.dart';
import '../app/services.dart';
import '../app/shell.dart';
import '../content/content.dart';
import '../core/course.dart';
import '../core/types.dart';
import '../i18n/i18n.dart';
import '../ui/kit.dart';
import '../ui/theme.dart';
import 'path.dart';

class Plan extends StatefulWidget {
  const Plan({super.key});
  @override
  State<Plan> createState() => _PlanState();
}

class _PlanState extends State<Plan> {
  bool _earlier = false;

  @override
  Widget build(BuildContext context) => ListenableBuilder(listenable: store, builder: (context, _) => _build(context));

  Widget _build(BuildContext context) {
    final units = content.units;
    final p = CourseProgress.of(store.data, units);
    final total = content.courseOrder.length;
    return PageBody(items: [
      PageHeader(
        start: true,
        en: 'Course path',
        ar: '\u0627\u0644\u0645\u0633\u0627\u0631',
        detail: [t('{n} of {m} lessons done', {'n': p.done.length, 'm': total}), riwayah],
        secondaryDetail: const {1},
      ),
      SegmentedControl<String>(
        value: 'plan',
        onChanged: (v) => v == 'progress' ? go(context, 'progress') : null,
        options: [
          (value: 'plan', label: t('Plan'), icon: Icons.route_outlined),
          (value: 'progress', label: t('Progress'), icon: Icons.insights_outlined),
        ],
      ),
      // refresh item 8: a finished unit is one row with a check, the open unit a card that leads with its next lesson,
      // a locked unit one dashed row
      Column(crossAxisAlignment: CrossAxisAlignment.stretch, spacing: Space.sm, children: [
        for (final u in units)
          switch (statusOf(u, p)) {
            UnitStatus.passed => ListRow(
              icon: Icons.check,
              label: t('Unit {n}: {name}', {'n': u.n, 'name': isAr ? u.nameAr : u.nameEn}),
              hint: [t('done'), if (u.lessonIds.isNotEmpty) tn('{n} lesson', '{n} lessons', u.lessonIds.length)].join(sep),
              onTap: () => go(context, href('unit', u.id)),
            ),
            UnitStatus.active => _open(context, u, p),
            UnitStatus.locked => LockedUnit(
              name: t('Unit {n}: {name}', {'n': u.n, 'name': isAr ? u.nameAr : u.nameEn}),
              when: t('Opens after unit {n}', {'n': u.n - 1}),
            ),
          },
      ]),
    ]);
  }

  /// The open unit: its name and progress, its next lesson (or finale) with the page's one button, the lessons after
  /// it, then the earlier ones folded.
  Widget _open(BuildContext context, Unit u, CourseProgress p) {
    final c = context.c, ty = context.type;
    final n = u.lessonIds.where(p.done.contains).length;
    final next = p.next.unit?.id == u.id ? p.next : null;
    final nextId = next?.kind == 'lesson' ? next!.id : null;
    final steps = nextId == null ? null : local.getSteps(nextId);
    final started = steps != null && ((steps['done'] as List).isNotEmpty || steps['current'] != 'hear');
    final done = [for (final id in u.lessonIds) if (p.done.contains(id)) id];
    final ahead = [for (final id in u.lessonIds) if (!p.done.contains(id) && id != nextId) id];
    final fin = u.finale;
    final finaleNext = next?.kind == 'finale';
    ListRow lessonRow(String id, {bool isDone = false}) => ListRow(
      icon: isDone ? Icons.check : Icons.menu_book_outlined,
      label: content.getLesson(id)?.nameAr ?? '',
      hint: t('Lesson {n}', {'n': content.courseOrder.indexOf(id) + 1}),
      onTap: () => go(context, href('learn', id)),
    );
    return Panel(children: [
      Column(crossAxisAlignment: CrossAxisAlignment.start, spacing: Space.xs, children: [
        Text(t('Unit {n}', {'n': u.n}), style: ty.label.weight(isAr ? 700 : 600).copyWith(color: c.secondary, letterSpacing: isAr ? 0 : 0.6)),
        Text(u.nameAr, textDirection: TextDirection.rtl, style: ty.arabicHeadline.copyWith(color: c.onSurface)),
        if (!isAr) Text(u.nameEn, style: ty.bodyMd.weight(500).copyWith(color: c.onSurfaceVariant)),
      ]),
      if (u.lessonIds.isNotEmpty)
        Column(crossAxisAlignment: CrossAxisAlignment.stretch, spacing: Space.xsPlus, children: [
          Text(t('{n} of {m} lessons done', {'n': n, 'm': u.lessonIds.length}), style: ty.bodyMd.copyWith(color: c.onSurfaceVariant)),
          Progress(value: n / u.lessonIds.length),
        ]),
      if (nextId != null || (finaleNext && fin != null))
        Container(
          padding: const EdgeInsets.all(Space.md),
          decoration: BoxDecoration(color: c.primaryContainer, borderRadius: BorderRadius.circular(Radii.control)),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, spacing: Space.sm, children: [
            Text(
              nextId != null ? t('Next: lesson {n}', {'n': content.courseOrder.indexOf(nextId) + 1}) : t('Unit {n} finale', {'n': u.n}),
              style: ty.label.weight(700).copyWith(color: c.onPrimaryContainer),
            ),
            Text(nextId != null ? content.getLesson(nextId)?.nameAr ?? '' : fin!.label, textDirection: TextDirection.rtl, style: ty.naskh(22).weight(700).copyWith(color: c.onSurface)),
            AppButton(
              label: nextId != null ? (started ? t('Continue lesson') : t('Start lesson')) : t('Recite the finale'),
              iconEnd: Icons.arrow_forward,
              block: true,
              onPressed: () => go(context, nextId != null ? href('learn', nextId) : '${href('unit', u.id)}?finale=1'),
            ),
          ]),
        ),
      if (ahead.isNotEmpty || (fin != null && !finaleNext && !p.finaleDone(u)) || done.isNotEmpty)
        Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          for (final id in ahead) lessonRow(id),
          if (fin != null && !finaleNext && !p.finaleDone(u))
            ListRow(icon: Icons.star_outline, label: fin.label, hint: t('Unit finale: recite the passage'), onTap: () => go(context, '${href('unit', u.id)}?finale=1')),
          if (done.isNotEmpty) ...[
            Semantics(
              expanded: _earlier,
              child: ListRow(label: t('Earlier lessons ({n})', {'n': done.length}), onTap: () => setState(() => _earlier = !_earlier)),
            ),
            if (_earlier) for (final id in done) lessonRow(id, isDone: true),
          ],
        ]),
      Align(
        alignment: AlignmentDirectional.centerStart,
        child: Semantics(
          label: t('Open unit {n}, {name}', {'n': u.n, 'name': isAr ? u.nameAr : u.nameEn}),
          child: AppButton(label: t('Open the unit'), iconEnd: Icons.chevron_right, variant: ButtonVariant.tertiary, onPressed: () => go(context, href('unit', u.id))),
        ),
      ),
    ]);
  }
}
