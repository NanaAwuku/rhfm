import { formatDate, formatDuration, useSermon, useSermons } from "@rhfm/api";
import { Alert, Badge, Button, Card, Container, Section, Skeleton } from "@rhfm/ui";
import { ArrowLeft, BookOpen, Calendar, Church, Clock, Download, Mic, Video } from "lucide-react";
import { Link, useParams } from "react-router";

import { SermonCard } from "../components/cards";
import { QueryState } from "../components/query-state";
import { pageMeta, useSeo } from "../lib/seo";

export function meta() {
  return pageMeta({
    title: "Sermon",
    description: "Teaching from Redemption Hour Faith Ministries.",
    type: "article",
  });
}

export default function SermonDetail() {
  const { slug } = useParams();
  const query = useSermon(slug);
  const sermon = query.data;

  const related = useSermons(
    { per_page: 4, ...(sermon?.preacher ? { preacher: sermon.preacher } : {}) },
    { enabled: Boolean(sermon?.preacher) },
  );

  useSeo(
    {
      title: sermon?.title ?? "Sermon",
      description: sermon?.summary,
      image: sermon?.thumbnail_url,
      type: "article",
    },
    Boolean(sermon),
  );

  return (
    <>
      <Section className="pb-0">
        <Container>
          <Link
            to="/sermons"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-800"
          >
            <ArrowLeft className="size-4" aria-hidden />
            All sermons
          </Link>

          <div className="mt-8">
            <QueryState
              isPending={query.isPending}
              error={query.error}
              skeleton={
                <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
                  <div>
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="mt-4 h-10 w-4/5" />
                    <Skeleton className="mt-3 h-10 w-2/3" />
                    <Skeleton className="mt-8 aspect-[16/9] w-full" />
                  </div>
                  <Skeleton className="h-64 w-full" />
                </div>
              }
            >
              {sermon ? (
                <article className="grid gap-10 lg:grid-cols-[1fr_20rem] lg:gap-14">
                  <div className="min-w-0">
                    {sermon.series ? (
                      <p className="text-xs font-semibold tracking-[0.16em] text-gold-600 uppercase">
                        {sermon.series}
                      </p>
                    ) : null}

                    <h1 className="mt-3 display text-4xl font-semibold sm:text-5xl lg:text-6xl">
                      {sermon.title}
                    </h1>

                    <p className="mt-5 text-lg text-ink-500">{sermon.summary}</p>

                    {sermon.thumbnail_url ? (
                      <img
                        src={sermon.thumbnail_url}
                        alt=""
                        className="mt-8 aspect-[16/9] w-full rounded-card object-cover shadow-lifted"
                      />
                    ) : null}

                    {sermon.audio_url ? (
                      <div className="mt-6 rounded-card border border-mist-200 bg-white p-4">
                        <p className="mb-3 text-sm font-medium text-ink-700">Listen</p>
                        <audio controls preload="none" className="w-full" src={sermon.audio_url}>
                          Your browser does not support the audio element.
                        </audio>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <a href={sermon.audio_url} download>
                            <Button variant="secondary" size="sm">
                              <Download className="size-4" aria-hidden />
                              Download audio
                            </Button>
                          </a>
                          {sermon.video_url ? (
                            <a href={sermon.video_url} target="_blank" rel="noreferrer noopener">
                              <Button variant="ghost" size="sm">
                                <Video className="size-4" aria-hidden />
                                Watch on video
                              </Button>
                            </a>
                          ) : null}
                        </div>
                      </div>
                    ) : (
                      <Alert tone="info" className="mt-6">
                        Audio for this message has not been uploaded yet. Recordings are added as
                        they are processed.
                      </Alert>
                    )}

                    {sermon.body ? (
                      <div className="prose-rhfm mt-10">
                        {sermon.body.split("\n\n").map((paragraph, index) => (
                          <p key={index}>{paragraph}</p>
                        ))}
                      </div>
                    ) : null}

                    {sermon.tags.length ? (
                      <div className="mt-10 flex flex-wrap gap-2 border-t border-mist-200 pt-6">
                        {sermon.tags.map((tag) => (
                          <Link key={tag} to={`/sermons?search=${encodeURIComponent(tag)}`}>
                            <Badge className="hover:bg-mist-300">{tag}</Badge>
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <aside className="lg:sticky lg:top-32 lg:self-start">
                    <Card className="p-6">
                      <h2 className="text-sm font-semibold text-ink-800">Details</h2>
                      <dl className="mt-4 space-y-4 text-sm">
                        <div className="flex gap-3">
                          <Mic className="mt-0.5 size-4 shrink-0 text-gold-500" aria-hidden />
                          <div>
                            <dt className="text-xs text-ink-400">Preacher</dt>
                            <dd className="font-medium text-ink-700">{sermon.preacher}</dd>
                          </div>
                        </div>

                        {sermon.scripture_reference ? (
                          <div className="flex gap-3">
                            <BookOpen className="mt-0.5 size-4 shrink-0 text-gold-500" aria-hidden />
                            <div>
                              <dt className="text-xs text-ink-400">Passage</dt>
                              <dd className="font-medium text-ink-700">
                                {sermon.scripture_reference}
                              </dd>
                            </div>
                          </div>
                        ) : null}

                        {sermon.branch ? (
                          <div className="flex gap-3">
                            <Church className="mt-0.5 size-4 shrink-0 text-gold-500" aria-hidden />
                            <div>
                              <dt className="text-xs text-ink-400">Assembly</dt>
                              <dd>
                                <Link
                                  to={`/branches/${sermon.branch.slug}`}
                                  className="font-medium text-navy-600 hover:underline"
                                >
                                  {sermon.branch.name}
                                </Link>
                              </dd>
                            </div>
                          </div>
                        ) : null}

                        <div className="flex gap-3">
                          <Calendar className="mt-0.5 size-4 shrink-0 text-gold-500" aria-hidden />
                          <div>
                            <dt className="text-xs text-ink-400">Preached</dt>
                            <dd className="font-medium text-ink-700">
                              {formatDate(sermon.preached_at)}
                            </dd>
                          </div>
                        </div>

                        {sermon.duration_seconds ? (
                          <div className="flex gap-3">
                            <Clock className="mt-0.5 size-4 shrink-0 text-gold-500" aria-hidden />
                            <div>
                              <dt className="text-xs text-ink-400">Length</dt>
                              <dd className="font-medium text-ink-700">
                                {formatDuration(sermon.duration_seconds)}
                              </dd>
                            </div>
                          </div>
                        ) : null}
                      </dl>
                    </Card>
                  </aside>
                </article>
              ) : null}
            </QueryState>
          </div>
        </Container>
      </Section>

      {sermon && related.data && related.data.data.length > 1 ? (
        <Section>
          <Container>
            <h2 className="text-2xl font-semibold">More from {sermon.preacher}</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.data.data
                .filter((item) => item.id !== sermon.id)
                .slice(0, 3)
                .map((item) => (
                  <SermonCard key={item.id} sermon={item} />
                ))}
            </div>
          </Container>
        </Section>
      ) : null}
    </>
  );
}
