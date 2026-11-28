// =============================================================================
// CONFIGURATION & METADATA
// =============================================================================

function getManifest() {
    return JSON.stringify({
        "id": "123av",
        "name": "123AV",
        "version": "1.0.9",
        "baseUrl": "https://123av.org",
        "referrer": "https://123av.org/",
        "iconUrl": "https://123av.org/assets/123av/favicon.png",
        "isEnabled": true,
        "isAdult": true,
        "type": "MOVIE",
        "layoutType": "HORIZONTAL",
        "subtitleCat": true
    });
}

function getHomeSections() {
    return JSON.stringify([
        { slug: 'dm539/vi/new', title: 'Mới Cập Nhật', type: 'Horizontal', path: '' },
        { slug: 'dm230/vi', title: 'Trang Chủ (VI)', type: 'Horizontal', path: '' },
        { slug: 'vi/actresses', title: 'Nữ Diễn Viên', type: 'Horizontal', path: '' },
        { slug: 'vi/makers', title: 'Nhà Sản Xuất', type: 'Grid', path: '' }
    ]);
}

function getPrimaryCategories() {
    return JSON.stringify([
        { name: 'Mới cập nhật', slug: 'dm539/vi/new' },
        { name: 'Trang chủ VI', slug: 'dm230/vi' },
        { name: 'Nữ diễn viên', slug: 'vi/actresses' },
        { name: 'Thể loại', slug: 'vi/genres' },
        { name: 'Nhà sản xuất', slug: 'vi/makers' }
    ]);
}

function getFilterConfig() {
    return JSON.stringify({
        sort: [
            { name: 'Mới nhất', value: 'new' },
            { name: 'Hôm nay', value: 'today' },
            { name: 'Tuần này', value: 'week' },
            { name: 'Tháng này', value: 'month' }
        ],
        category: [
            { name: "Mới cập nhật", value: "dm539/vi/new" },
            { name: "Trang chủ VI", value: "dm230/vi" },
            { name: "Nữ diễn viên", value: "vi/actresses" },
            { name: "Tất cả thể loại", value: "vi/genres" },
            { name: "Nhà sản xuất", value: "vi/makers" }
        ]
    });
}

// =============================================================================
// URL GENERATION
// =============================================================================

function getUrlList(slug, filtersJson) {
    var filters = {};
    try {
        filters = JSON.parse(filtersJson || "{}");
    } catch (e) {
        filters = {};
    }
    var page = parseInt(filters.page, 10) || 1;
    var baseUrl = "https://123av.org";

    var path = String(slug || "dm539/vi/new").trim();
    if (path.indexOf("http") === 0) {
        path = path.replace(/^https?:\/\/[^\/]+/i, "");
    }
    if (path.indexOf("/") === 0) {
        path = path.substring(1);
    }

    if (
        path.indexOf("vi/") !== 0 &&
        path.indexOf("en/") !== 0 &&
        path.indexOf("ja/") !== 0 &&
        !/^dm\d+\//i.test(path)
    ) {
        path = "vi/" + path;
    }

    var url = baseUrl + "/" + path;
    url += (url.indexOf("?") !== -1 ? "&" : "?") + "page=" + page;

    if (filters.sort && filters.sort !== "new") {
        url += "&sort=" + encodeURIComponent(filters.sort);
    }

    return url;
}

function getUrlSearch(keyword, filtersJson) {
    var filters = {};
    try {
        filters = JSON.parse(filtersJson || "{}");
    } catch (e) {
        filters = {};
    }
    var page = parseInt(filters.page, 10) || 1;
    var cleanKeyword = encodeURIComponent(String(keyword || "").trim());
    return "https://123av.org/vi/search/" + cleanKeyword + "?page=" + page;
}

function getUrlDetail(slug) {
    if (!slug) return "https://123av.org/dm230/vi";
    var cleanSlug = String(slug).trim();

    if (cleanSlug.indexOf("http") === 0) return cleanSlug;
    if (cleanSlug.indexOf("/") === 0) return "https://123av.org" + cleanSlug;
    if (/^(?:vi|en|ja)\//i.test(cleanSlug)) return "https://123av.org/" + cleanSlug;
    if (/^dm\d+\//i.test(cleanSlug)) return "https://123av.org/" + cleanSlug;
    return "https://123av.org/vi/" + cleanSlug;
}

function getUrlCategories() { return "https://123av.org/vi/genres"; }
function getUrlCountries() { return ""; }
function getUrlYears() { return ""; }

// =============================================================================
// PARSERS
// =============================================================================

var PluginUtils = {
    cleanText: function (text) {
        if (!text) return "";
        return String(text).replace(/<[^>]*>/g, "")
            .replace(/&amp;/g, "&")
            .replace(/&quot;/g, '"')
            .replace(/&#039;/g, "'")
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
            .replace(/\s+/g, " ")
            .trim();
    },
    getMeta: function (html, property) {
        if (!html) return "";
        var regex1 = new RegExp('(?:property|name)=["\']' + property + '["\'][^>]*content=(["\'])(.*?)\\1', 'i');
        var regex2 = new RegExp('content=(["\'])(.*?)\\1[^>]*(?:property|name)=["\']' + property + '["\']', 'i');
        var match = html.match(regex1) || html.match(regex2);
        return match ? match[2] : "";
    },
    decodePlayerJson: function (escapedStr) {
        try {
            var cleanStr = String(escapedStr || "").replace(/\\u([0-9a-fA-F]{4})/g, function (match, grp) {
                return String.fromCharCode(parseInt(grp, 16));
            }).replace(/\\"/g, '"').replace(/\\\//g, '/');
            var parsed = JSON.parse(cleanStr);
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }
};

function isNonVideoPath(slugOrCode) {
    var s = String(slugOrCode || "").toLowerCase();
    return (
        s === "" ||
        s === "new" ||
        s === "release" ||
        s === "uncensored-leak" ||
        s === "actresses" ||
        s === "genres" ||
        s === "makers" ||
        s === "search" ||
        s.indexOf("actresses/") === 0 ||
        s.indexOf("genres/") === 0 ||
        s.indexOf("makers/") === 0 ||
        s.indexOf("search/") === 0 ||
        s.indexOf("dm") === 0
    );
}

function parseListResponse(html) {
    try {
        html = String(html || "");
        var movies = [];
        var seenSlugs = {};

        var actressLinkMatch = html.match(/href="[^"]*\/actresses\/[^"]+"/g);
        var isActressesPage = actressLinkMatch && actressLinkMatch.length > 12 &&
            (html.indexOf('Actresses') !== -1 || html.indexOf('Nữ diễn viên') !== -1);

        var genreLinkMatch = html.match(/href="[^"]*\/genres\/[^"]+"/g);
        var isAllGenresPage = !isActressesPage && genreLinkMatch && genreLinkMatch.length > 15 &&
            (html.indexOf('Genres') !== -1 || html.indexOf('Thể loại') !== -1);

        if (isActressesPage) {
            var actressRegex = /<a[^>]+href="([^"]*\/actresses\/([^"\/?#]+))"[^>]*>([\s\S]*?)<\/a>/gi;
            var aMatch;
            while ((aMatch = actressRegex.exec(html)) !== null) {
                var aSlug = "vi/actresses/" + aMatch[2];
                var aName = PluginUtils.cleanText(aMatch[3]);
                if (!aName || aName.length < 2 || aName.match(/^\d+/) || aName.indexOf('.') !== -1) continue;
                if (!seenSlugs[aSlug]) {
                    seenSlugs[aSlug] = true;
                    movies.push({
                        id: aSlug,
                        title: aName,
                        posterUrl: "",
                        backdropUrl: "",
                        description: "Nữ diễn viên",
                        year: 0,
                        quality: "ACTRESS",
                        episode_current: "",
                        lang: ""
                    });
                }
            }
        } else if (isAllGenresPage) {
            var genreRegex = /<a[^>]+href="([^"]*\/genres\/([^"\/?#]+))"[^>]*>([\s\S]*?)<\/a>/gi;
            var gMatch;
            while ((gMatch = genreRegex.exec(html)) !== null) {
                var gSlug = "vi/genres/" + gMatch[2];
                var gName = PluginUtils.cleanText(gMatch[3]).replace(/\d+,\d+|\d+/g, '').trim();
                if (!gName || gName.length < 2) continue;
                if (!seenSlugs[gSlug]) {
                    seenSlugs[gSlug] = true;
                    movies.push({
                        id: gSlug,
                        title: gName,
                        posterUrl: "",
                        backdropUrl: "",
                        description: "Thể loại",
                        year: 0,
                        quality: "CAT",
                        episode_current: "",
                        lang: ""
                    });
                }
            }
        } else {
            // Quét các thẻ <a> trỏ trực tiếp tới /<lang>/<code> hoặc /v/<code>
            var linkRegex = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
            var match;
            while ((match = linkRegex.exec(html)) !== null) {
                var attrs = match[1] || "";
                var inner = match[2] || "";

                var hrefMatch = attrs.match(/href=["']([^"']+)["']/i);
                if (!hrefMatch) continue;
                var href = hrefMatch[1].trim();

                var pathOnly = href.replace(/^https?:\/\/[^\/]+/i, "").split("?")[0].split("#")[0];
                var codeMatch = pathOnly.match(/^\/(?:(?:vi|en|ja)\/)?(?:v\/)?([a-z0-9]+-[a-z0-9_-]+)$/i) ||
                                pathOnly.match(/^\/(?:(?:vi|en|ja)\/)?v\/([^\/?#]+)$/i);
                if (!codeMatch) continue;

                var videoCode = codeMatch[1];
                if (isNonVideoPath(videoCode)) continue;

                var slug = "vi/" + videoCode;
                if (seenSlugs[slug]) continue;
                seenSlugs[slug] = true;

                // Lấy ngữ cảnh xung quanh thẻ <a> để tìm ảnh bìa / tiêu đề nếu nằm ngoài thẻ <a>
                var startIdx = Math.max(0, match.index - 500);
                var endIdx = Math.min(html.length, match.index + match[0].length + 500);
                var blockHtml = html.substring(startIdx, endIdx);

                var altMatch = attrs.match(/alt=["']([^"']+)["']/i) ||
                               attrs.match(/title=["']([^"']+)["']/i) ||
                               inner.match(/<img[^>]+(?:alt|title)=["']([^"']+)["']/i) ||
                               blockHtml.match(/<h[234][^>]*>([\s\S]*?)<\/h[234]>/i);

                var rawTitle = altMatch ? PluginUtils.cleanText(altMatch[1]) : "";
                var title = rawTitle || videoCode.toUpperCase();

                var imgMatch = inner.match(/<img[^>]+(?:data-src|src)=["']([^"']+)["']/i) ||
                               blockHtml.match(/<img[^>]+(?:data-src|src)=["']([^"']+)["']/i);
                var poster = imgMatch ? imgMatch[1].trim() : "";
                if (poster && poster.indexOf("//") === 0) poster = "https:" + poster;

                var durMatch = inner.match(/<span[^>]*>\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*<\/span>/i) ||
                               blockHtml.match(/>\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*</);
                var duration = durMatch ? PluginUtils.cleanText(durMatch[1]) : "";

                movies.push({
                    id: slug,
                    title: title,
                    posterUrl: poster,
                    backdropUrl: poster,
                    description: duration ? "Thời lượng: " + duration : "",
                    year: 0,
                    quality: "HD",
                    episode_current: duration || "Full",
                    lang: videoCode.toUpperCase()
                });
            }
        }

        var currentPage = 1;
        var totalPages = 1;

        var activePageMatch = html.match(/class="[^"]*active[^"]*"[^>]*>(\d+)<\/span>/i) ||
                              html.match(/class="[^"]*active[^"]*"[^>]*>(\d+)<\/a>/i);
        if (activePageMatch) currentPage = parseInt(activePageMatch[1], 10) || 1;

        var pageLinks = html.match(/[?&]page=(\d+)/g);
        if (pageLinks) {
            for (var p = 0; p < pageLinks.length; p++) {
                var numMatch = pageLinks[p].match(/\d+/);
                if (numMatch) {
                    var num = parseInt(numMatch[0], 10);
                    if (num > totalPages) totalPages = num;
                }
            }
        }

        return JSON.stringify({
            items: movies,
            pagination: {
                currentPage: currentPage,
                totalPages: Math.max(totalPages, currentPage),
                totalItems: movies.length,
                itemsPerPage: 20
            }
        });
    } catch (e) {
        return JSON.stringify({
            items: [],
            pagination: {
                currentPage: 1,
                totalPages: 1,
                totalItems: 0,
                itemsPerPage: 20
            }
        });
    }
}

function parseSearchResponse(html) {
    return parseListResponse(html);
}

function parseMovieDetail(htmlContent, pageUrl) {
    try {
        htmlContent = String(htmlContent || "");
        var title = PluginUtils.getMeta(htmlContent, "og:title") || "";
        var thumb = PluginUtils.getMeta(htmlContent, "og:image") || "";
        var desc = PluginUtils.getMeta(htmlContent, "og:description") || "";

        var coverMatch = htmlContent.match(/style="background-image:url\(['"]?([^'")]+cover\.jpg[^'")]+)['"]?\)"/i) ||
                         htmlContent.match(/background-image:url\(['"]?([^'")]+cover\.jpg[^'")]+)['"]?\)/i) ||
                         htmlContent.match(/src="([^"]+cover\.jpg[^"]*)"/i);
        if (coverMatch) {
            thumb = coverMatch[1];
        } else if (thumb.indexOf("logo-square.png") !== -1 || thumb.indexOf("logo") !== -1) {
            var coverGenericMatch = htmlContent.match(/https?:\/\/[^\s"'><]+?\/cover\.jpg[^\s"'><]*/i);
            if (coverGenericMatch) {
                thumb = coverGenericMatch[0];
            }
        }

        var releaseMatch = htmlContent.match(/<dt>(?:Release date|Ngày phát hành)<\/dt>\s*<dd>([^<]+)<\/dd>/i);
        var year = 0;
        if (releaseMatch) {
            var yr = parseInt(releaseMatch[1].substring(0, 4), 10);
            if (yr) year = yr;
        }

        var actors = [];
        var actorPattern = /href="[^"]*\/actresses\/[^"]+">([^<]+)<\/a>/gi;
        var match;
        while ((match = actorPattern.exec(htmlContent)) !== null) {
            var aName = PluginUtils.cleanText(match[1]);
            if (aName && actors.indexOf(aName) === -1) actors.push(aName);
        }

        var genres = [];
        var genrePattern = /href="[^"]*\/genres\/[^"]+">([^<]+)<\/a>/gi;
        while ((match = genrePattern.exec(htmlContent)) !== null) {
            var gName = PluginUtils.cleanText(match[1]);
            if (gName && genres.indexOf(gName) === -1) genres.push(gName);
        }

        var director = "";
        var dirMatch = htmlContent.match(/<dt>(?:Maker|Nhà sản xuất)<\/dt>\s*<dd>[\s\S]*?href="[^"]*">([^<]+)<\/a>/i);
        if (dirMatch) director = PluginUtils.cleanText(dirMatch[1]);

        var servers = [];
        var playerJsonMatch = /player\(\s*JSON\.parse\(\s*['"]([^'"]+)['"]\s*\)/i.exec(htmlContent);

        if (playerJsonMatch) {
            var playerItems = PluginUtils.decodePlayerJson(playerJsonMatch[1]);
            var episodes = [];
            for (var i = 0; i < playerItems.length; i++) {
                var item = playerItems[i] || {};
                episodes.push({
                    id: item.url || pageUrl || "",
                    name: "Server HD #" + (item.name || (i + 1)),
                    slug: "server-" + (i + 1)
                });
            }
            if (episodes.length > 0) {
                servers.push({
                    name: "123AV Play",
                    episodes: episodes
                });
            }
        }

        var slug = "";
        var canonicalMatch = htmlContent.match(/<link\s+rel="canonical"\s+href="https:\/\/123av\.org\/[^"\/]+\/(?:v\/)?([^"]+)"/i);
        if (canonicalMatch) slug = canonicalMatch[1];

        return JSON.stringify({
            id: slug,
            title: PluginUtils.cleanText(title),
            posterUrl: thumb,
            backdropUrl: thumb,
            description: PluginUtils.cleanText(desc),
            year: year,
            rating: 0,
            quality: "HD",
            servers: servers,
            episode_current: servers.length > 0 ? "Full" : "No Source",
            lang: "Vi",
            category: genres.join(", "),
            country: "Japan",
            director: director,
            casts: actors.join(", ")
        });
    } catch (e) {
        return "null";
    }
}

function parseDetailResponse(htmlContent, pageUrl) {
    var targetUrl = pageUrl || "";
    if (!targetUrl && htmlContent) {
        var canon = String(htmlContent).match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
        if (canon) targetUrl = canon[1];
    }
    return JSON.stringify({
        url: targetUrl,
        isEmbed: true,
        headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Referer": "https://123av.org/"
        },
        subtitles: []
    });
}

function parseCategoriesResponse(html) {
    try {
        html = String(html || "");
        var categories = [];
        var genreRegex = /<a[^>]+href="([^"]*\/genres\/([^"\/?#]+))"[^>]*>([\s\S]*?)<\/a>/gi;
        var foundGenres = {};
        var match;

        while ((match = genreRegex.exec(html)) !== null) {
            var slug = "vi/genres/" + match[2];
            var name = PluginUtils.cleanText(match[3]).replace(/\d+,\d+|\d+/g, '').trim();
            if (!name || name.length < 2) continue;

            if (!foundGenres[slug]) {
                categories.push({ name: name, slug: slug });
                foundGenres[slug] = true;
            }
        }
        return JSON.stringify(categories);
    } catch (e) {
        return "[]";
    }
}

function parseCountriesResponse(html) { return "[]"; }
function parseYearsResponse(html) { return "[]"; }
